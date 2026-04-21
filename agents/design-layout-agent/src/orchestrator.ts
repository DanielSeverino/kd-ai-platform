import fs from "node:fs/promises";
import path from "node:path";
import { buildFrontendAgentInput } from "./adapters/frontend-handoff-adapter";
import { getConfig } from "./config";
import { loadStageContext } from "./loader";
import { MemoryStore } from "./memory";
import { runAnalyzeStage } from "./stages/analyze";
import { runComposeStage } from "./stages/compose";
import { runCriticStage } from "./stages/critic";
import { runStrategyStage } from "./stages/strategy";
import {
  DesignAgentInput,
  DesignAgentOutput,
  FrontendAgentInput,
  FrontendHandoff,
  LLMClient,
  PipelineResults,
} from "./types";
import { Logger } from "./utils/logger";
import { withRetry } from "./utils/retry";
import { SchemaValidator } from "./validator";

export class DesignLayoutOrchestrator {
  private readonly logger = new Logger(getConfig().logLevel);
  private readonly memory = new MemoryStore();

  constructor(private readonly llm: LLMClient) {}

  async run(rawInput: unknown): Promise<DesignAgentOutput> {
    const context = await loadStageContext();
    const validator = new SchemaValidator({
      inputSchema: context.inputSchema,
      outputSchema: context.outputSchema,
    });

    await this.memory.init();

    const input = validator.validateInput(rawInput);
    this.logger.info("Input schema validated.", {
      request_id: input.request_id,
    });

    const analysis = await runAnalyzeStage({
      llm: this.llm,
      input: {
        rawInput: input,
        context,
      },
    });

    this.logger.info("Analyze stage completed.", {
      request_id: input.request_id,
    });

    const strategy = await runStrategyStage({
      llm: this.llm,
      input: {
        rawInput: input,
        context,
        priorResults: { analysis },
      },
    });

    this.logger.info("Strategy stage completed.", {
      request_id: input.request_id,
    });

    const composition = await this.runCompositionWithRetry({
      input,
      context,
      priorResults: { analysis, strategy },
    });

    this.logger.info("Compose stage completed.", {
      request_id: input.request_id,
    });

    const critic = await runCriticStage({
      llm: this.llm,
      input: {
        rawInput: input,
        context,
        priorResults: {
          analysis,
          strategy,
          composition,
        },
      },
    });

    this.logger.info("Critic stage completed.", {
      request_id: input.request_id,
      passed: critic.validation.passed,
    });

    const frontendHandoff = this.buildFrontendHandoff({
      input,
      results: {
        analysis,
        strategy,
        composition,
        critic,
      },
    });

    const frontendAgentInput = this.buildFrontendAgentInput({
      input,
      frontendHandoff,
    });

    const output = this.buildOutput({
      input,
      results: {
        analysis,
        strategy,
        composition,
        critic,
      },
      frontendHandoff,
    });

    const validatedOutput = validator.validateOutput(output);

    await this.memory.saveExecution({
      input,
      output: validatedOutput,
    });

    await this.persistOutputFiles({
      requestId: input.request_id,
      output: validatedOutput,
      frontendHandoff,
      frontendAgentInput,
    });

    this.logger.info("Execution persisted to memory.", {
      request_id: input.request_id,
      status: validatedOutput.status,
    });

    return validatedOutput;
  }

  private async runCompositionWithRetry(params: {
    input: DesignAgentInput;
    context: Awaited<ReturnType<typeof loadStageContext>>;
    priorResults: Pick<PipelineResults, "analysis" | "strategy">;
  }): Promise<PipelineResults["composition"]> {
    const config = getConfig();
    let lastRecommendations: string[] = [];

    return withRetry({
      attempts: config.maxRetries + 1,
      fn: async () => {
        const composition = await runComposeStage({
          llm: this.llm,
          input: {
            rawInput: params.input,
            context: params.context,
            priorResults: {
              ...params.priorResults,
            },
            retryFeedback: lastRecommendations,
          },
        });

        const preCritic = await runCriticStage({
          llm: this.llm,
          input: {
            rawInput: params.input,
            context: params.context,
            priorResults: {
              ...params.priorResults,
              composition,
            },
          },
        });

        if (preCritic.validation.passed) {
          return composition;
        }

        lastRecommendations = [
          ...(preCritic.validation.issues_found ?? []),
          ...(preCritic.validation.recommendations ?? []),
        ];

        throw new Error(
          `Composition failed pre-validation: ${lastRecommendations.join("; ")}`,
        );
      },
      shouldRetry: (_error, attempt) => {
        const configRetryAllowed = attempt <= config.maxRetries;
        if (configRetryAllowed) {
          this.logger.warn("Retrying compose stage with critic feedback.", {
            attempt,
            feedback: lastRecommendations,
          });
        }
        return configRetryAllowed;
      },
    });
  }

  private buildFrontendHandoff(params: {
    input: DesignAgentInput;
    results: PipelineResults;
  }): FrontendHandoff {
    const screenName =
      typeof params.input.screen?.name === "string"
        ? params.input.screen.name
        : "Unknown Screen";

    const screenType =
      typeof params.input.screen?.type === "string"
        ? params.input.screen.type
        : "other";

    const primaryGoal =
      typeof params.input.goal?.primary_goal === "string"
        ? params.input.goal.primary_goal
        : "Undefined primary goal";

    const implementationNotes: string[] = [];

    for (const section of params.results.strategy.information_architecture.sections) {
      implementationNotes.push(
        `Implement section "${section.name}" in order ${section.order} with purpose "${section.purpose}".`,
      );
    }

    for (const component of params.results.composition.components_used) {
      implementationNotes.push(
        `Use component "${component.name}" from "${component.source}"${
          component.variant ? ` with variant "${component.variant}"` : ""
        }.`,
      );
    }

    if (params.results.composition.responsive_behavior?.mobile_strategy) {
      implementationNotes.push(
        `Mobile strategy: ${params.results.composition.responsive_behavior.mobile_strategy}`,
      );
    }

    if (params.results.composition.responsive_behavior?.desktop_strategy) {
      implementationNotes.push(
        `Desktop strategy: ${params.results.composition.responsive_behavior.desktop_strategy}`,
      );
    }

    if (params.results.critic.validation.recommendations?.length) {
      for (const recommendation of params.results.critic.validation.recommendations) {
        implementationNotes.push(`Validation recommendation: ${recommendation}`);
      }
    }

    return {
      request_id: params.input.request_id,
      screen_name: screenName,
      screen_type: screenType,
      primary_goal: primaryGoal,
      implementation_priority: this.mapImplementationPriority(
        params.input.screen?.priority,
      ),
      sections: params.results.strategy.information_architecture.sections,
      components: params.results.composition.components_used,
      states: params.results.composition.states_covered ?? [],
      responsive_behavior: {
        mobile_strategy:
          params.results.composition.responsive_behavior?.mobile_strategy,
        desktop_strategy:
          params.results.composition.responsive_behavior?.desktop_strategy,
        breakpoints_considered:
          params.results.composition.responsive_behavior?.breakpoints_considered,
      },
      implementation_notes: implementationNotes,
      validation_warnings: params.results.critic.validation.checks
        .filter((check) => check.status === "warning")
        .map((check) =>
          check.notes ? `${check.name}: ${check.notes}` : check.name,
        ),
      assets_required: [],
    };
  }

  private buildFrontendAgentInput(params: {
    input: DesignAgentInput;
    frontendHandoff: FrontendHandoff;
  }): FrontendAgentInput {
    return buildFrontendAgentInput({
      input: params.input,
      frontendHandoff: params.frontendHandoff,
      designOutputFile: `output/${params.input.request_id}.output.json`,
      frontendHandoffFile: `output/${params.input.request_id}.frontend-handoff.json`,
    });
  }

  private buildOutput(params: {
    input: DesignAgentInput;
    results: PipelineResults;
    frontendHandoff: FrontendHandoff;
  }): DesignAgentOutput {
    const screenName =
      typeof params.input.screen?.name === "string"
        ? params.input.screen.name
        : "Unknown Screen";

    const primaryGoal =
      typeof params.input.goal?.primary_goal === "string"
        ? params.input.goal.primary_goal
        : "Undefined primary goal";

    const preferredStyle = Array.isArray(params.input.constraints?.preferred_style)
      ? params.input.constraints.preferred_style.join(", ")
      : "consistent product style";

    const designDirection = `Structured ${String(
      params.input.screen?.type ?? "screen",
    )} focused on ${primaryGoal}, following ${preferredStyle}.`;

    const failedErrors = params.results.critic.validation.passed
      ? undefined
      : [
          ...(params.results.critic.validation.issues_found ?? []),
          ...(params.results.critic.validation.recommendations ?? []),
        ];

    return {
      request_id: params.input.request_id,
      status: params.results.critic.validation.passed ? "success" : "failed",
      summary: {
        screen_name: screenName,
        primary_goal: primaryGoal,
        design_direction: designDirection,
        ux_rationale:
          "The layout was derived through staged analysis, information architecture planning, system-compliant composition, and final critical validation.",
      },
      reference_analysis: params.results.analysis.reference_analysis,
      information_architecture: params.results.strategy.information_architecture,
      components_used: params.results.composition.components_used,
      states_covered: params.results.composition.states_covered,
      responsive_behavior: params.results.composition.responsive_behavior,
      validation: params.results.critic.validation,
      deliverables: {
        figma: {
          published: false,
        },
        handoff: {
          generated: true,
          frontend_notes: params.frontendHandoff.implementation_notes,
          implementation_priority: params.frontendHandoff.implementation_priority,
          assets_required: params.frontendHandoff.assets_required ?? [],
        },
        wireframe_generated:
          params.input.deliverables?.generate_wireframe === true,
        high_fidelity_generated:
          params.input.deliverables?.generate_high_fidelity === true,
      },
      memory_record: {
        save_to_memory: true,
        tags: this.buildMemoryTags(params.input),
        approval_candidate: params.results.critic.validation.passed,
      },
      frontend_handoff: params.frontendHandoff,
      errors: failedErrors,
    };
  }

  private async persistOutputFiles(params: {
    requestId: string;
    output: DesignAgentOutput;
    frontendHandoff: FrontendHandoff;
    frontendAgentInput: FrontendAgentInput;
  }): Promise<void> {
    const outputDir = path.join(getConfig().rootDir, "output");
    await fs.mkdir(outputDir, { recursive: true });

    await Promise.all([
      fs.writeFile(
        path.join(outputDir, `${params.requestId}.output.json`),
        JSON.stringify(params.output, null, 2),
        "utf8",
      ),
      fs.writeFile(
        path.join(outputDir, `${params.requestId}.frontend-handoff.json`),
        JSON.stringify(params.frontendHandoff, null, 2),
        "utf8",
      ),
      fs.writeFile(
        path.join(outputDir, `${params.requestId}.frontend-agent-input.json`),
        JSON.stringify(params.frontendAgentInput, null, 2),
        "utf8",
      ),
    ]);
  }

  private mapImplementationPriority(
    priority: unknown,
  ): "low" | "medium" | "high" | "critical" {
    if (
      priority === "low" ||
      priority === "medium" ||
      priority === "high" ||
      priority === "critical"
    ) {
      return priority;
    }

    return "medium";
  }

  private buildMemoryTags(input: DesignAgentInput): string[] {
    const tags: string[] = [];

    if (typeof input.project?.name === "string") {
      tags.push(input.project.name);
    }

    if (typeof input.project?.domain === "string") {
      tags.push(input.project.domain);
    }

    if (typeof input.screen?.type === "string") {
      tags.push(input.screen.type);
    }

    if (Array.isArray(input.platform?.targets)) {
      for (const target of input.platform.targets) {
        if (typeof target === "string") {
          tags.push(target);
        }
      }
    }

    return [...new Set(tags)];
  }
}
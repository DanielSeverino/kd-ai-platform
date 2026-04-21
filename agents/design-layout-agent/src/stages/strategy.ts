import { LLMClient, StageExecutionInput, StrategyResult } from "../types";

function buildSystemPrompt(input: StageExecutionInput): string {
  return [
    input.context.agentPurpose,
    "",
    input.context.designRules,
    "",
    "You are running the STRATEGY stage of the design-layout-agent.",
    "Return only valid JSON.",
    "Do not include markdown fences.",
    "Define information architecture, section order, and CTA hierarchy.",
  ].join("\n");
}

function buildUserPrompt(input: StageExecutionInput): string {
  return [
    input.context.prompts.strategy,
    "",
    "INPUT:",
    JSON.stringify(input.rawInput, null, 2),
    "",
    "ANALYSIS_RESULT:",
    JSON.stringify(input.priorResults?.analysis ?? {}, null, 2),
  ].join("\n");
}

export async function runStrategyStage(params: {
  llm: LLMClient;
  input: StageExecutionInput;
}): Promise<StrategyResult> {
  return params.llm.generateStructuredJson<StrategyResult>({
    stageName: "strategy",
    systemPrompt: buildSystemPrompt(params.input),
    userPrompt: buildUserPrompt(params.input),
    options: {
      temperature: 0.2,
      maxTokens: 2500,
    },
  });
}
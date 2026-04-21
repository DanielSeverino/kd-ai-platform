import { ComposeResult, LLMClient, StageExecutionInput } from "../types";

function buildSystemPrompt(input: StageExecutionInput): string {
  return [
    input.context.agentPurpose,
    "",
    input.context.designRules,
    "",
    "You are running the COMPOSE stage of the design-layout-agent.",
    "Return only valid JSON.",
    "Do not include markdown fences.",
    "Use the design system whenever possible.",
    "If proposing a new component, justify it.",
  ].join("\n");
}

function buildUserPrompt(input: StageExecutionInput): string {
  const feedbackSection =
    input.retryFeedback && input.retryFeedback.length > 0
      ? ["", "RETRY_FEEDBACK:", JSON.stringify(input.retryFeedback, null, 2)].join(
          "\n",
        )
      : "";

  return [
    input.context.prompts.compose,
    "",
    "INPUT:",
    JSON.stringify(input.rawInput, null, 2),
    "",
    "ANALYSIS_RESULT:",
    JSON.stringify(input.priorResults?.analysis ?? {}, null, 2),
    "",
    "STRATEGY_RESULT:",
    JSON.stringify(input.priorResults?.strategy ?? {}, null, 2),
    feedbackSection,
  ].join("\n");
}

export async function runComposeStage(params: {
  llm: LLMClient;
  input: StageExecutionInput;
}): Promise<ComposeResult> {
  return params.llm.generateStructuredJson<ComposeResult>({
    stageName: "compose",
    systemPrompt: buildSystemPrompt(params.input),
    userPrompt: buildUserPrompt(params.input),
    options: {
      temperature: 0.25,
      maxTokens: 3000,
    },
  });
}
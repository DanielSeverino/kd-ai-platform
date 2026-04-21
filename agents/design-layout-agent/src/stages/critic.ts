import { CriticResult, LLMClient, StageExecutionInput } from "../types";

function buildSystemPrompt(input: StageExecutionInput): string {
  return [
    input.context.agentPurpose,
    "",
    input.context.designRules,
    "",
    "You are running the CRITIC stage of the design-layout-agent.",
    "Return only valid JSON.",
    "Do not include markdown fences.",
    "Be strict about hierarchy, consistency, accessibility, responsiveness, and implementation readiness.",
    "If critical issues exist, fail the validation.",
  ].join("\n");
}

function buildUserPrompt(input: StageExecutionInput): string {
  return [
    input.context.prompts.critic,
    "",
    "INPUT:",
    JSON.stringify(input.rawInput, null, 2),
    "",
    "ANALYSIS_RESULT:",
    JSON.stringify(input.priorResults?.analysis ?? {}, null, 2),
    "",
    "STRATEGY_RESULT:",
    JSON.stringify(input.priorResults?.strategy ?? {}, null, 2),
    "",
    "COMPOSITION_RESULT:",
    JSON.stringify(input.priorResults?.composition ?? {}, null, 2),
  ].join("\n");
}

export async function runCriticStage(params: {
  llm: LLMClient;
  input: StageExecutionInput;
}): Promise<CriticResult> {
  return params.llm.generateStructuredJson<CriticResult>({
    stageName: "critic",
    systemPrompt: buildSystemPrompt(params.input),
    userPrompt: buildUserPrompt(params.input),
    options: {
      temperature: 0.1,
      maxTokens: 2500,
    },
  });
}
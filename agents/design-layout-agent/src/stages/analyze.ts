import { AnalyzeResult, LLMClient, StageExecutionInput } from "../types";

function buildSystemPrompt(input: StageExecutionInput): string {
  return [
    input.context.agentPurpose,
    "",
    input.context.designRules,
    "",
    "You are running the ANALYZE stage of the design-layout-agent.",
    "Return only valid JSON.",
    "Do not include markdown fences.",
    "Do not create layouts yet.",
    "Focus on extracting patterns, strengths, weaknesses, and originality safeguards.",
  ].join("\n");
}

function buildUserPrompt(input: StageExecutionInput): string {
  return [
    input.context.prompts.analyze,
    "",
    "INPUT:",
    JSON.stringify(input.rawInput, null, 2),
  ].join("\n");
}

export async function runAnalyzeStage(params: {
  llm: LLMClient;
  input: StageExecutionInput;
}): Promise<AnalyzeResult> {
  return params.llm.generateStructuredJson<AnalyzeResult>({
    stageName: "analyze",
    systemPrompt: buildSystemPrompt(params.input),
    userPrompt: buildUserPrompt(params.input),
    options: {
      temperature: 0.2,
      maxTokens: 2500,
    },
  });
}
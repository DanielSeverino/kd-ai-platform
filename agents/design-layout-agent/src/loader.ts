import path from "node:path";
import { getConfig } from "./config";
import { readJsonFile, readUtf8 } from "./utils/file";
import { JsonObject, StageContext } from "./types";

export async function loadStageContext(): Promise<StageContext> {
  const config = getConfig();

  const [
    agentPurpose,
    designRules,
    analyze,
    strategy,
    compose,
    critic,
    inputSchema,
    outputSchema,
  ] = await Promise.all([
    readUtf8(path.join(config.docsDir, "agent-purpose.md")),
    readUtf8(path.join(config.rulesDir, "design-rules.md")),
    readUtf8(path.join(config.promptsDir, "analyze.md")),
    readUtf8(path.join(config.promptsDir, "strategy.md")),
    readUtf8(path.join(config.promptsDir, "compose.md")),
    readUtf8(path.join(config.promptsDir, "critic.md")),
    readJsonFile<JsonObject>(path.join(config.schemasDir, "input.schema.json")),
    readJsonFile<JsonObject>(path.join(config.schemasDir, "output.schema.json")),
  ]);

  return {
    agentPurpose,
    designRules,
    prompts: {
      analyze,
      strategy,
      compose,
      critic,
    },
    inputSchema,
    outputSchema,
  };
}
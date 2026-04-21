import path from "node:path";
import { AppConfig } from "./types";

export function getConfig(): AppConfig {
  const rootDir = process.cwd();

  const maxRetriesRaw = process.env.DESIGN_AGENT_MAX_RETRIES ?? "1";
  const maxRetries = Number.parseInt(maxRetriesRaw, 10);

  const logLevel =
    (process.env.DESIGN_AGENT_LOG_LEVEL as AppConfig["logLevel"] | undefined) ??
    "info";

  return {
    rootDir,
    docsDir: path.join(rootDir, "docs"),
    promptsDir: path.join(rootDir, "prompts"),
    rulesDir: path.join(rootDir, "rules"),
    schemasDir: path.join(rootDir, "schemas"),
    memoryDir: path.resolve(
      rootDir,
      process.env.DESIGN_AGENT_MEMORY_DIR ?? "./memory",
    ),
    maxRetries: Number.isNaN(maxRetries) ? 1 : Math.max(0, maxRetries),
    logLevel,
  };
}
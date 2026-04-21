import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { MockableLLMClient } from "./llm";
import { DesignLayoutOrchestrator } from "./orchestrator";

async function main(): Promise<void> {
  const inputPath = process.argv[2];

  if (!inputPath) {
    console.error(
      "Usage: npm run dev -- ./examples/input.json\n\nPass the path to a valid input JSON file.",
    );
    process.exit(1);
  }

  const resolvedInputPath = path.resolve(process.cwd(), inputPath);
  const raw = await fs.readFile(resolvedInputPath, "utf8");
  const parsed = JSON.parse(raw);

  const llm = new MockableLLMClient();
  const orchestrator = new DesignLayoutOrchestrator(llm);

  const output = await orchestrator.run(parsed);

  console.log(JSON.stringify(output, null, 2));
}

main().catch((error) => {
  console.error("Fatal error while running design-layout-agent.");
  console.error(error instanceof Error ? error.stack : error);
  process.exit(1);
});
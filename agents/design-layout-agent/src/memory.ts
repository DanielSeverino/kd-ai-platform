import path from "node:path";
import { getConfig } from "./config";
import {
  ensureDir,
  fileExists,
  readUtf8,
  writeJsonFile,
} from "./utils/file";
import { DesignAgentInput, DesignAgentOutput, JsonObject } from "./types";

interface ExecutionRecord extends JsonObject {
  request_id: string;
  timestamp: string;
  approved: boolean;
  input: DesignAgentInput;
  output: DesignAgentOutput;
}

type ExecutionHistory = ExecutionRecord[];

export class MemoryStore {
  private readonly baseDir: string;
  private readonly approvedPath: string;
  private readonly rejectedPath: string;
  private readonly historyPath: string;

  constructor() {
    const config = getConfig();
    this.baseDir = config.memoryDir;
    this.approvedPath = path.join(this.baseDir, "approved-layouts.json");
    this.rejectedPath = path.join(this.baseDir, "rejected-layouts.json");
    this.historyPath = path.join(this.baseDir, "execution-history.json");
  }

  async init(): Promise<void> {
    await ensureDir(this.baseDir);
    await this.ensureJsonFile(this.approvedPath);
    await this.ensureJsonFile(this.rejectedPath);
    await this.ensureJsonFile(this.historyPath);
  }

  async saveExecution(params: {
    input: DesignAgentInput;
    output: DesignAgentOutput;
  }): Promise<void> {
    const approved = params.output.validation.passed;

    const record: ExecutionRecord = {
      request_id: params.input.request_id,
      timestamp: new Date().toISOString(),
      approved,
      input: params.input,
      output: params.output,
    };

    const [history, target] = await Promise.all([
      this.readHistory(this.historyPath),
      this.readHistory(approved ? this.approvedPath : this.rejectedPath),
    ]);

    history.push(record);
    target.push(record);

    await Promise.all([
      writeJsonFile(this.historyPath, history),
      writeJsonFile(approved ? this.approvedPath : this.rejectedPath, target),
    ]);
  }

  private async ensureJsonFile(filePath: string): Promise<void> {
    const exists = await fileExists(filePath);

    if (!exists) {
      await writeJsonFile(filePath, []);
      return;
    }

    const content = (await readUtf8(filePath)).trim();

    if (!content) {
      await writeJsonFile(filePath, []);
      return;
    }

    try {
      JSON.parse(content);
    } catch {
      await writeJsonFile(filePath, []);
    }
  }

  private async readHistory(filePath: string): Promise<ExecutionHistory> {
    const content = (await readUtf8(filePath)).trim();

    if (!content) {
      return [];
    }

    try {
      const parsed = JSON.parse(content) as unknown;

      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed as ExecutionHistory;
    } catch {
      return [];
    }
  }
}
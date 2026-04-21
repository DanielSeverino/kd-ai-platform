type LogLevel = "debug" | "info" | "warn" | "error";

const rank: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export class Logger {
  constructor(private readonly level: LogLevel = "info") {}

  private shouldLog(target: LogLevel): boolean {
    return rank[target] >= rank[this.level];
  }

  private format(level: LogLevel, message: string, meta?: unknown): string {
    const ts = new Date().toISOString();
    const base = `[${ts}] [${level.toUpperCase()}] ${message}`;
    if (meta === undefined) {
      return base;
    }
    return `${base}\n${JSON.stringify(meta, null, 2)}`;
  }

  debug(message: string, meta?: unknown): void {
    if (this.shouldLog("debug")) {
      console.log(this.format("debug", message, meta));
    }
  }

  info(message: string, meta?: unknown): void {
    if (this.shouldLog("info")) {
      console.log(this.format("info", message, meta));
    }
  }

  warn(message: string, meta?: unknown): void {
    if (this.shouldLog("warn")) {
      console.warn(this.format("warn", message, meta));
    }
  }

  error(message: string, meta?: unknown): void {
    if (this.shouldLog("error")) {
      console.error(this.format("error", message, meta));
    }
  }
}
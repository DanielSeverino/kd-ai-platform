import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';

type ArchitectArtifacts = {
  answerPath: string | null;
  contextPath: string | null;
  decisionPath: string | null;
  answerContent: string | null;
  contextContent: unknown | null;
  decisionContent: unknown | null;
};

function envOrDefault(name: string, fallback: string): string {
  return process.env[name]?.trim() || fallback;
}

function safeReadText(filePath: string): string | null {
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath, 'utf8');
}

function safeReadJson(filePath: string): unknown | null {
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

export function readArchitectArtifacts(): ArchitectArtifacts {
  const outputPath = path.resolve(
    process.cwd(),
    envOrDefault('ARCHITECT_OUTPUT_PATH', '../architect-agent/output')
  );

  const answerPath = path.join(outputPath, 'latest-answer.md');
  const contextPath = path.join(outputPath, 'latest-context.json');
  const decisionPath = path.join(outputPath, 'latest-decision.json');

  return {
    answerPath: fs.existsSync(answerPath) ? answerPath : null,
    contextPath: fs.existsSync(contextPath) ? contextPath : null,
    decisionPath: fs.existsSync(decisionPath) ? decisionPath : null,
    answerContent: safeReadText(answerPath),
    contextContent: safeReadJson(contextPath),
    decisionContent: safeReadJson(decisionPath)
  };
}
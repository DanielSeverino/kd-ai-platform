import fs from 'node:fs';
import path from 'node:path';

function safeTimestamp(date: Date): string {
  return date.toISOString().replace(/[:.]/g, '-');
}

export function saveDecisionToFiles(decision: unknown): {
  latestPath: string;
  historyPath: string;
} {
  const now = new Date();
  const timestamp = safeTimestamp(now);

  const outputDir = path.resolve(process.cwd(), 'output');
  const historyDir = path.join(outputDir, 'history');

  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(historyDir, { recursive: true });

  const latestPath = path.join(outputDir, 'latest-decision.json');
  const historyPath = path.join(historyDir, `${timestamp}-decision.json`);

  const content = JSON.stringify(decision, null, 2);

  fs.writeFileSync(latestPath, content, 'utf8');
  fs.writeFileSync(historyPath, content, 'utf8');

  return {
    latestPath,
    historyPath
  };
}
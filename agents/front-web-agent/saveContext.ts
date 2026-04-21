import fs from 'node:fs';
import path from 'node:path';

type SaveContextInput = {
  userGoal: string;
  architectDecision: unknown;
  backendDelivery: unknown;
  selectedContext: unknown;
};

function safeTimestamp(date: Date): string {
  return date.toISOString().replace(/[:.]/g, '-');
}

export function saveContextToFiles(input: SaveContextInput): {
  latestPath: string;
  historyPath: string;
} {
  const now = new Date();
  const timestamp = safeTimestamp(now);

  const outputDir = path.resolve(process.cwd(), 'output');
  const historyDir = path.join(outputDir, 'history');

  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(historyDir, { recursive: true });

  const latestPath = path.join(outputDir, 'latest-context.json');
  const historyPath = path.join(historyDir, `${timestamp}-context.json`);

  const payload = {
    generatedAt: now.toISOString(),
    userGoal: input.userGoal,
    architectDecision: input.architectDecision,
    backendDelivery: input.backendDelivery,
    selectedContext: input.selectedContext
  };

  const content = JSON.stringify(payload, null, 2);

  fs.writeFileSync(latestPath, content, 'utf8');
  fs.writeFileSync(historyPath, content, 'utf8');

  return {
    latestPath,
    historyPath
  };
}
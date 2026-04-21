import fs from 'node:fs';
import path from 'node:path';

export function savePatchPlanToFiles(plan: unknown): {
  latestPath: string;
  historyPath: string;
} {
  const now = new Date();
  const timestamp = now.toISOString().replace(/[:.]/g, '-');

  const outputDir = path.resolve(process.cwd(), 'output');
  const historyDir = path.join(outputDir, 'history');

  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(historyDir, { recursive: true });

  const latestPath = path.join(outputDir, 'latest-patch-plan.json');
  const historyPath = path.join(historyDir, `${timestamp}-patch-plan.json`);

  const content = JSON.stringify(plan, null, 2);

  fs.writeFileSync(latestPath, content, 'utf8');
  fs.writeFileSync(historyPath, content, 'utf8');

  return {
    latestPath,
    historyPath
  };
}
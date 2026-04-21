import fs from 'node:fs';
import path from 'node:path';

export function saveDeliveryToFiles(delivery: unknown): {
  latestPath: string;
  historyPath: string;
} {
  const now = new Date();
  const timestamp = now.toISOString().replace(/[:.]/g, '-');

  const outputDir = path.resolve(process.cwd(), 'output');
  const historyDir = path.join(outputDir, 'history');

  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(historyDir, { recursive: true });

  const latestPath = path.join(outputDir, 'latest-delivery.json');
  const historyPath = path.join(historyDir, `${timestamp}-delivery.json`);

  const content = JSON.stringify(delivery, null, 2);

  fs.writeFileSync(latestPath, content, 'utf8');
  fs.writeFileSync(historyPath, content, 'utf8');

  return {
    latestPath,
    historyPath
  };
}
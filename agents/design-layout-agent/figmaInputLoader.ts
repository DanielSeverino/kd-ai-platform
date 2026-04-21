import fs from 'node:fs';
import path from 'node:path';

function safeReadJson<T>(filePath: string): T | null {
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
}

export function loadFeatureModel() {
  const filePath = path.resolve(process.cwd(), '../../orchestrator/output/feature-model.latest.json');
  return { content: safeReadJson<any>(filePath), path: fs.existsSync(filePath) ? filePath : null };
}

export function loadFrontInspection() {
  const filePath = path.resolve(process.cwd(), '../../orchestrator/output/mcp-results/t-003.json');
  return { content: safeReadJson<any>(filePath), path: fs.existsSync(filePath) ? filePath : null };
}

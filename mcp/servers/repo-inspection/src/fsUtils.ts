import fs from 'node:fs';
import path from 'node:path';

export function ensureDirExists(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    throw new Error(`Directory not found: ${dirPath}`);
  }
}

export function walkDir(root: string, maxDepth = 8): string[] {
  const results: string[] = [];

  function walk(current: string, depth: number): void {
    if (depth > maxDepth) return;
    if (!fs.existsSync(current)) return;

    const entries = fs.readdirSync(current, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      results.push(fullPath);

      if (entry.isDirectory()) {
        walk(fullPath, depth + 1);
      }
    }
  }

  walk(root, 0);
  return results;
}

export function toRepoRelative(repoRoot: string, targetPath: string): string {
  return path.relative(repoRoot, targetPath).replace(/\\/g, '/');
}

export function readFileSafe(filePath: string, maxChars = 12000): string {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return content.length > maxChars ? content.slice(0, maxChars) : content;
  } catch {
    return '';
  }
}

export function fileExists(filePath: string): boolean {
  return fs.existsSync(filePath);
}
import fs from 'node:fs';
import path from 'node:path';
import { isInvalidTarget, isProtectedTarget } from './pathGuards.ts';

export type ApplyItem = {
  sourcePath: string; // absoluto, resolvido pelo repoApplyAgent
  targetPath: string; // relativo ao repo root
  mode: 'copy' | 'insert';
};

export function previewApply(items: ApplyItem[]) {
  return items.map((item) => ({
    ...item,
    previewOnly: isProtectedTarget(item.targetPath),
    invalidReason: isInvalidTarget(item.targetPath)
  }));
}

export function applyValidatedItems(repoRoot: string, items: ApplyItem[]) {
  const results: Array<{ targetPath: string; status: string; reason: string }> = [];

  for (const item of items) {
    const invalidReason = isInvalidTarget(item.targetPath);
    if (invalidReason) {
      results.push({ targetPath: item.targetPath, status: 'skipped', reason: invalidReason });
      continue;
    }

    if (isProtectedTarget(item.targetPath)) {
      results.push({
        targetPath: item.targetPath,
        status: 'skipped',
        reason: 'protected file — review-first required'
      });
      continue;
    }

    const absSource = path.resolve(item.sourcePath);
    if (!fs.existsSync(absSource)) {
      results.push({
        targetPath: item.targetPath,
        status: 'skipped',
        reason: `source file not found: ${absSource}`
      });
      continue;
    }

    const absTarget = path.resolve(repoRoot, item.targetPath);

    try {
      fs.mkdirSync(path.dirname(absTarget), { recursive: true });
      fs.copyFileSync(absSource, absTarget);
      results.push({ targetPath: item.targetPath, status: 'applied', reason: 'copied' });
    } catch (err) {
      results.push({
        targetPath: item.targetPath,
        status: 'failed',
        reason: err instanceof Error ? err.message : String(err)
      });
    }
  }

  return results;
}

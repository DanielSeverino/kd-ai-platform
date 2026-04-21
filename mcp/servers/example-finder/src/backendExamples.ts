import path from 'node:path';
import { walkDir, toRepoRelative, readFileSnippet, scorePath } from './utils.js';

export function findBackendExamples(
  repoRoot: string,
  primaryService: string,
  bffs: string[] = [],
  feature = 'auth'
) {
  const roots = [
    path.join(repoRoot, 'services', primaryService),
    ...bffs.map((bff) => path.join(repoRoot, 'services', bff))
  ];

  const tokens =
    feature.toLowerCase().includes('auth') || feature.toLowerCase().includes('login')
      ? ['auth', 'login', 'two', 'factor', 'forgot', 'reset', 'handler', 'router', 'client']
      : feature.toLowerCase().split(/\s+/).filter(Boolean);

  const candidates = roots
    .flatMap((root) => walkDir(root, 8))
    .filter((p) => p.endsWith('.go') || p.endsWith('.sql'))
    .map((p) => {
      const rel = toRepoRelative(repoRoot, p);
      return {
        path: rel,
        score: scorePath(rel, tokens),
        snippet: readFileSnippet(p)
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 15);

  return {
    primaryService,
    bffs,
    feature,
    candidates
  };
}
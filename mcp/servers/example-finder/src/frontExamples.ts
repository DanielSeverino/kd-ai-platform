import path from 'node:path';
import { walkDir, toRepoRelative, readFileSnippet, scorePath } from './utils.js';

export function findFrontExamples(repoRoot: string, feature: string) {
  const appRoot = path.join(repoRoot, 'apps', 'front-web');
  const allPaths = walkDir(appRoot, 10);

  const tokens =
    feature.toLowerCase().includes('auth') || feature.toLowerCase().includes('login')
      ? ['auth', 'login', 'forgot', 'reset', 'modal', 'form', 'template']
      : feature.toLowerCase().split(/\s+/).filter(Boolean);

  const candidates = allPaths
    .filter((p) => p.endsWith('.svelte') || p.endsWith('.ts'))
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
    .slice(0, 12);

  return {
    feature,
    candidates
  };
}
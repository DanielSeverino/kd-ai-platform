import fs from 'node:fs';
import path from 'node:path';
import type { BackendDirMatch, BackendFileMatch } from './artifactContracts.ts';

function walkDir(root: string, maxDepth = 8): string[] {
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

function classifyDir(relativePath: string): BackendDirMatch['kind'] {
  const p = relativePath.replace(/\\/g, '/').toLowerCase();

  if (p === '') return 'unknown';
  if (p === '.' || p === '/') return 'unknown';
  if (p === 'cmd' || p.includes('/cmd')) return 'cmd';
  if (p === 'internal' || p.includes('/internal')) return 'internal';
  if (p.includes('/application') || p.includes('/app')) return 'application';
  if (p.includes('/domain')) return 'domain';
  if (p.includes('/repository') || p.includes('/repositories')) return 'repository';
  if (p.includes('/infra') || p.includes('/infrastructure')) return 'infra';
  if (p.includes('/api') || p.includes('/http') || p.includes('/handlers')) return 'api';
  if (p.includes('/contracts') || p.includes('/dto') || p.includes('/dtos')) return 'contracts';
  if (p.includes('/config')) return 'config';

  return 'unknown';
}

function classifyFile(relativePath: string): BackendFileMatch['kind'] {
  const p = relativePath.replace(/\\/g, '/').toLowerCase();
  const name = path.basename(p);

  if (name === 'main.go') return 'main-go';
  if (p.includes('handler') || p.includes('/http/') || p.includes('/api/')) return 'handler';
  if (p.includes('service.go')) return 'service';
  if (p.includes('usecase') || p.includes('use_case')) return 'usecase';
  if (p.includes('repository') || p.includes('repo.go')) return 'repository';
  if (p.includes('dto') || p.includes('contract')) return p.includes('contract') ? 'contract' : 'dto';
  if (p.includes('router') || p.includes('routes')) return 'router';
  if (p.includes('client')) return 'client';
  if (p.includes('config')) return 'config';

  return 'unknown';
}

export function findServiceRoot(repoRoot: string, serviceName: string): string | null {
  const candidates = [
    path.join(repoRoot, 'services', serviceName),
    path.join(repoRoot, 'apps', serviceName),
    path.join(repoRoot, serviceName)
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
      return candidate;
    }
  }

  return null;
}

export function scanServiceStructure(serviceRoot: string | null): {
  structure: BackendDirMatch[];
  files: BackendFileMatch[];
} {
  if (!serviceRoot) {
    return { structure: [], files: [] };
  }

  const allPaths = walkDir(serviceRoot, 8);
  const structure: BackendDirMatch[] = [];
  const files: BackendFileMatch[] = [];

  for (const fullPath of allPaths) {
    const relative = path.relative(serviceRoot, fullPath).replace(/\\/g, '/');
    if (!relative) continue;

    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      structure.push({
        path: relative,
        kind: classifyDir(relative),
        reason: 'Detected directory in target service'
      });
    } else {
      files.push({
        path: relative,
        kind: classifyFile(relative),
        reason: 'Detected file in target service'
      });
    }
  }

  return {
    structure: dedupeDirMatches(structure),
    files: dedupeFileMatches(files)
  };
}

function dedupeDirMatches(items: BackendDirMatch[]): BackendDirMatch[] {
  const seen = new Set<string>();
  const result: BackendDirMatch[] = [];

  for (const item of items) {
    const key = `${item.kind}:${item.path}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }

  return result;
}

function dedupeFileMatches(items: BackendFileMatch[]): BackendFileMatch[] {
  const seen = new Set<string>();
  const result: BackendFileMatch[] = [];

  for (const item of items) {
    const key = `${item.kind}:${item.path}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }

  return result;
}
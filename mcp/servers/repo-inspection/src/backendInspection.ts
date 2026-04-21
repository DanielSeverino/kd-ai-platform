import path from 'node:path';
import { ensureDirExists, walkDir, toRepoRelative } from './fsUtils.js';

function findServiceRoot(repoRoot: string, serviceName: string): string | null {
  const candidates = [
    path.join(repoRoot, 'services', serviceName),
    path.join(repoRoot, 'apps', serviceName),
    path.join(repoRoot, serviceName)
  ];

  for (const candidate of candidates) {
    try {
      ensureDirExists(candidate);
      return candidate;
    } catch {
      continue;
    }
  }

  return null;
}

function classifyFile(rel: string): string {
  const p = rel.toLowerCase();
  if (p.endsWith('main.go')) return 'main-go';
  if (p.includes('router.go')) return 'router';
  if (p.includes('handler')) return 'handler';
  if (p.includes('client')) return 'client';
  if (p.includes('dto') || p.includes('contract')) return 'contract';
  if (p.includes('service')) return 'service';
  if (p.includes('repository') || p.includes('store')) return 'repository';
  return 'unknown';
}

function inspectOneService(repoRoot: string, serviceName: string) {
  const root = findServiceRoot(repoRoot, serviceName);
  if (!root) {
    return {
      service: serviceName,
      root: null,
      structure: [],
      files: []
    };
  }

  const allPaths = walkDir(root, 8);
  const structure = allPaths
    .filter((p) => !p.endsWith('.go') && !p.endsWith('.ts') && !p.endsWith('.js') && !p.endsWith('.sql'))
    .map((p) => toRepoRelative(root, p));

  const files = allPaths
    .filter((p) => p.endsWith('.go') || p.endsWith('.sql') || p.endsWith('.ts'))
    .map((p) => {
      const rel = toRepoRelative(root, p);
      return {
        path: rel,
        kind: classifyFile(rel)
      };
    });

  const highlights = {
    cmdRoot: structure.find((p) => p === 'cmd' || p.startsWith('cmd/')) ?? null,
    internalRoot: structure.find((p) => p === 'internal' || p.startsWith('internal/')) ?? null,
    apiRoot:
      structure.find((p) => p.startsWith('internal/httpapi')) ??
      structure.find((p) => p.startsWith('internal/server')) ??
      null,
    routerFiles: files.filter((f) => f.kind === 'router').map((f) => f.path),
    handlerFiles: files.filter((f) => f.kind === 'handler').map((f) => f.path),
    clientFiles: files.filter((f) => f.kind === 'client').map((f) => f.path)
  };

  return {
    service: serviceName,
    root: toRepoRelative(repoRoot, root),
    structure,
    files,
    highlights
  };
}

export function inspectBackendServices(
  repoRoot: string,
  primaryService: string,
  secondaryServices: string[] = []
) {
  const primary = inspectOneService(repoRoot, primaryService);
  const secondaries = secondaryServices.map((service) => inspectOneService(repoRoot, service));

  return {
    repoRoot,
    primary,
    secondaries,
    strategy: {
      primaryService: primary.service,
      primaryRoot: primary.root,
      apiRoot: primary.highlights?.apiRoot ?? null,
      shouldUseExistingStructure: Boolean(primary.root),
      shouldPatchRoutersNotReplace: true,
      recommendedTargets: [
        ...((primary.highlights?.handlerFiles ?? []).slice(0, 5)),
        ...secondaries.flatMap((s) => s.highlights?.routerFiles ?? [])
      ]
    }
  };
}
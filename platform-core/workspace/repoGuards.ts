/**
 * Guards para classificar e validar paths do repositório BBG.
 * Todos os paths são normalizados com barras normais antes de comparar.
 */

function norm(p: string): string {
  return p.replace(/\\/g, '/');
}

export function isFrontPath(p: string): boolean {
  const n = norm(p);
  return n.startsWith('apps/front-web/') || n.startsWith('apps/control-panel/');
}

export function isBackendPath(p: string): boolean {
  return norm(p).startsWith('services/');
}

export function isDocsPath(p: string): boolean {
  return norm(p).startsWith('docs/');
}

export function isContractsPath(p: string): boolean {
  const n = norm(p);
  return n.startsWith('packages/contracts/') || n.startsWith('packages/shared/');
}

export function isProtectedFile(p: string): boolean {
  const n = norm(p).toLowerCase();
  return (
    n.endsWith('/router.go') ||
    n.endsWith('/main.go') ||
    n.endsWith('/config.go') ||
    n.endsWith('/handlers.go') ||
    n.endsWith('+layout.svelte') ||
    n.endsWith('+layout.server.ts') ||
    n.endsWith('template-registry.ts') ||
    n.endsWith('hooks.server.ts')
  );
}

export function classifyPath(p: string): 'backend' | 'front' | 'docs' | 'contracts' | 'unknown' {
  if (isBackendPath(p)) return 'backend';
  if (isFrontPath(p)) return 'front';
  if (isDocsPath(p)) return 'docs';
  if (isContractsPath(p)) return 'contracts';
  return 'unknown';
}

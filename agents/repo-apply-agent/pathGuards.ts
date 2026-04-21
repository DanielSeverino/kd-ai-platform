function normalize(p: string): string {
  return p.replace(/\\/g, '/');
}

const ALLOWLIST_PREFIXES = [
  'services/',
  'apps/front-web/',
  'apps/control-panel/',
  'docs/',
  'packages/contracts/',
  'packages/shared/'
];

const PROTECTED_SUFFIXES = [
  '/router.go',
  '/main.go',
  '/config.go',
  '/handlers.go',
  '+layout.svelte',
  '+layout.server.ts',
  'template-registry.ts',
  'hooks.server.ts'
];

export function classifyTargetPath(targetPath: string): 'backend' | 'front' | 'docs' | 'contracts' | 'invalid' {
  const p = normalize(targetPath);
  if (p.startsWith('services/')) return 'backend';
  if (p.startsWith('apps/front-web/') || p.startsWith('apps/control-panel/')) return 'front';
  if (p.startsWith('docs/')) return 'docs';
  if (p.startsWith('packages/contracts/') || p.startsWith('packages/shared/')) return 'contracts';
  return 'invalid';
}

export function isInvalidTarget(targetPath: string): string | null {
  const p = normalize(targetPath);

  if (classifyTargetPath(p) === 'invalid') {
    return `Path fora do allowlist: ${p}. Prefixos permitidos: ${ALLOWLIST_PREFIXES.join(', ')}`;
  }
  if (p.startsWith('internal/')) return `Path de backend sem prefixo de serviço: ${p}`;
  if (p.startsWith('services/internal/')) return `Path de backend inválido (falta nome do serviço): ${p}`;
  if (p.startsWith('src/')) return `Path de front deve começar com apps/front-web/: ${p}`;
  return null;
}

export function isProtectedTarget(targetPath: string): boolean {
  const p = normalize(targetPath).toLowerCase();
  return PROTECTED_SUFFIXES.some((suffix) => p.endsWith(suffix.toLowerCase()));
}

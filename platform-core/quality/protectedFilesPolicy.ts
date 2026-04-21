/**
 * Arquivos protegidos — nunca devem ser sobrescritos por geração automática.
 *
 * Operações permitidas em arquivos protegidos:
 *   - insert-into-existing-file (com anchor de inserção explícito)
 *   - review-first (geração manual com revisão humana obrigatória)
 *
 * Operações PROIBIDAS em arquivos protegidos:
 *   - create-new-file (sobreescrita completa)
 *   - qualquer aplicação automática sem revisão
 */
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

export function isProtectedTarget(targetFile: string): boolean {
  const normalized = targetFile.replace(/\\/g, '/').toLowerCase();
  return PROTECTED_SUFFIXES.some((suffix) => normalized.endsWith(suffix.toLowerCase()));
}

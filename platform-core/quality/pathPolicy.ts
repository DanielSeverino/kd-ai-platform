/**
 * Valida que o targetFile está dentro dos diretórios permitidos do BBG.
 *
 * Retorna uma string de erro se inválido, null se válido.
 */
export function validateTargetPath(targetFile: string): string | null {
  const p = targetFile.replace(/\\/g, '/');

  const allowlist = [
    'services/',
    'apps/front-web/',
    'apps/control-panel/',
    'docs/',
    'packages/contracts/',
    'packages/shared/'
  ];

  const isAllowed = allowlist.some((prefix) => p.startsWith(prefix));
  if (!isAllowed) {
    return `Path fora do allowlist: ${p}. Permitidos: ${allowlist.join(', ')}`;
  }

  // Paths inválidos de backend (sem prefixo de serviço)
  if (p.startsWith('services/internal/') || p.startsWith('internal/')) {
    return `Path de backend inválido (falta prefixo do serviço): ${p}`;
  }

  return null;
}

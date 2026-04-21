/**
 * Detecta placeholders inaceitáveis em código gerado.
 *
 * Um arquivo create-new-file com qualquer um destes padrões
 * deve ser rejeitado pelo applyValidator antes de chegar ao repo.
 */
export function containsTodo(content: string): boolean {
  return /\bTODO\b/i.test(content);
}

export function containsPlaceholder(content: string): boolean {
  return (
    containsTodo(content) ||
    /\bFIXME\b/i.test(content) ||
    /\bHACK\b/i.test(content) ||
    /placeholder/i.test(content) ||
    /not implemented/i.test(content) ||
    /StatusNotImplemented/.test(content)
  );
}

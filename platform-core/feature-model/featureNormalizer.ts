/**
 * Normaliza um prompt para comparação de keywords:
 * - minúsculas
 * - remove acentos (NFD)
 * - colapsa espaços múltiplos
 */
export function normalizePrompt(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

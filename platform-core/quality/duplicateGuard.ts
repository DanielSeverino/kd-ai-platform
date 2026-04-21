/**
 * Detecta targets duplicados em um batch de patch items.
 * Normaliza separadores antes de comparar (Windows vs Unix).
 */
export function findDuplicateTargets(targets: string[]): string[] {
  const seen = new Set<string>();
  const dup = new Set<string>();
  for (const t of targets) {
    const normalized = t.replace(/\\/g, '/').toLowerCase();
    if (seen.has(normalized)) dup.add(normalized);
    else seen.add(normalized);
  }
  return [...dup];
}

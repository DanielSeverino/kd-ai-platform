import { isProtectedTarget } from './protectedFilesPolicy.ts';

export type PatchRisk = 'low' | 'medium' | 'high';

/**
 * Classifica o risco de uma operação de patch em um arquivo alvo.
 *
 * high   → arquivo protegido (router, main, config, layout, etc.)
 * medium → arquivo de código fonte Go ou Svelte (novo, mas dentro da estrutura)
 * low    → arquivo de config, JSON, docs, markdown
 */
export function classifyPatchRisk(targetFile: string): PatchRisk {
  if (isProtectedTarget(targetFile)) return 'high';

  const lower = targetFile.replace(/\\/g, '/').toLowerCase();
  if (lower.endsWith('.go') || lower.endsWith('.svelte') || lower.endsWith('.ts')) {
    return 'medium';
  }

  return 'low';
}

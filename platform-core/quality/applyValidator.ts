import { validateTargetPath } from './pathPolicy.ts';
import { findDuplicateTargets } from './duplicateGuard.ts';
import { isProtectedTarget } from './protectedFilesPolicy.ts';
import { containsTodo } from './noTodoGate.ts';
import fs from 'node:fs';

export type PatchItem = {
  targetFile: string;
  operation: string;
  content?: string;
};

/**
 * Valida um batch de items antes de aplicar ao repo.
 *
 * Retorna lista de erros — se vazia, o batch é seguro para aplicar.
 */
export function validateApplyBatch(items: PatchItem[]): string[] {
  const targets = items.map((i) => i.targetFile);
  const errors: string[] = [];

  // 1. Sem targets duplicados
  const duplicates = findDuplicateTargets(targets);
  if (duplicates.length) {
    errors.push(`Targets duplicados: ${duplicates.join(', ')}`);
  }

  for (const item of items) {
    // 2. Path dentro do allowlist
    const pathError = validateTargetPath(item.targetFile);
    if (pathError) {
      errors.push(pathError);
      continue;
    }

    // 3. Arquivo protegido requer insert ou review-first, nunca create-new-file
    if (isProtectedTarget(item.targetFile)) {
      if (item.operation === 'create-new-file') {
        errors.push(`Arquivo protegido não pode ser create-new-file: ${item.targetFile} — use insert-into-existing-file ou review-first`);
      }
    }

    // 4. Conteúdo não pode ter TODO se operação for create-new-file
    if (item.operation === 'create-new-file' && item.content) {
      if (containsTodo(item.content)) {
        errors.push(`Arquivo create-new-file contém TODO: ${item.targetFile} — resolva antes de aplicar`);
      }
    }
  }

  return errors;
}

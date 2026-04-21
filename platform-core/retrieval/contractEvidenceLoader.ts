import fs from 'node:fs';
import path from 'node:path';
import { getWorkspaceConfig } from '../workspace/workspaceConfig.ts';

/**
 * Lista os arquivos de contrato existentes em packages/contracts/ do BBG.
 * Retorna lista vazia se o diretório não existir (não lança erro).
 */
export function loadContractEvidence(): { files: string[] } {
  let bbgRoot: string;
  try {
    bbgRoot = getWorkspaceConfig().bbgRoot;
  } catch {
    return { files: [] };
  }

  const root = path.join(bbgRoot, 'packages', 'contracts');
  if (!fs.existsSync(root)) return { files: [] };

  const files: string[] = [];
  const walk = (cur: string) => {
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const p = path.join(cur, entry.name);
      if (entry.isDirectory()) walk(p);
      else files.push(p);
    }
  };
  walk(root);
  return { files };
}

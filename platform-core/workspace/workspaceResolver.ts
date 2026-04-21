import path from 'node:path';
import fs from 'node:fs';
import { getWorkspaceConfig } from './workspaceConfig.ts';

export type WorkspaceResolved = {
  workspaceRoot: string;
  platformRoot: string;
  bbgRoot: string;
  docsRoot: string;
  contractsRoot: string;
};

export function resolveWorkspace(): WorkspaceResolved {
  const cfg = getWorkspaceConfig();
  return {
    workspaceRoot: path.resolve(cfg.workspaceRoot),
    platformRoot: path.resolve(cfg.platformRoot),
    bbgRoot: path.resolve(cfg.bbgRoot),
    docsRoot: path.resolve(cfg.docsRoot),
    contractsRoot: path.resolve(cfg.contractsRoot)
  };
}

/**
 * Resolve o workspace e valida que os diretórios críticos existem.
 * Lança erro descritivo indicando qual path está faltando.
 */
export function assertWorkspace(): WorkspaceResolved {
  const ws = resolveWorkspace();

  // Apenas bbgRoot é obrigatório existir em disco — o resto pode ser criado
  if (!fs.existsSync(ws.bbgRoot)) {
    throw new Error(
      `BBG repo root não encontrado: ${ws.bbgRoot}\n` +
      'Verifique a variável BBG_REPO_ROOT no seu .env.workspace'
    );
  }

  return ws;
}

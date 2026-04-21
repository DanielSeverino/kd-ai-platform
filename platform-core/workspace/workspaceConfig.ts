import path from 'node:path';
import os from 'node:os';

export type WorkspaceConfig = {
  workspaceRoot: string;
  platformRoot: string;
  bbgRoot: string;
  docsRoot: string;
  contractsRoot: string;
};

/**
 * Resolve os caminhos do workspace a partir de variáveis de ambiente.
 *
 * Variáveis obrigatórias:
 *   BBG_REPO_ROOT — caminho absoluto para o repositório BBG (igaming)
 *
 * Variáveis opcionais:
 *   KD_AI_PLATFORM_ROOT — caminho absoluto para este repositório (kd-ai-platform)
 *                          padrão: diretório pai do processo atual
 *   WORKSPACE_ROOT       — raiz dos projetos
 *                          padrão: diretório pai do KD_AI_PLATFORM_ROOT
 *
 * Paths são sempre normalizados com path.resolve() para evitar problemas
 * cross-platform com separadores e espaços.
 */
export function getWorkspaceConfig(): WorkspaceConfig {
  const bbgRoot = process.env.BBG_REPO_ROOT;
  if (!bbgRoot) {
    throw new Error(
      'BBG_REPO_ROOT environment variable is not set.\n' +
      'Set it in your .env.workspace file or system environment.\n' +
      'Example: BBG_REPO_ROOT=/Users/you/projects/igaming'
    );
  }

  // Resolve absoluto cross-platform
  const resolvedBbgRoot = path.resolve(bbgRoot);

  // platformRoot: onde este repositório está
  const platformRoot = process.env.KD_AI_PLATFORM_ROOT
    ? path.resolve(process.env.KD_AI_PLATFORM_ROOT)
    : path.resolve(process.cwd(), '..');

  // workspaceRoot: diretório pai dos dois projetos
  const workspaceRoot = process.env.WORKSPACE_ROOT
    ? path.resolve(process.env.WORKSPACE_ROOT)
    : path.resolve(platformRoot, '..');

  return {
    workspaceRoot,
    platformRoot,
    bbgRoot: resolvedBbgRoot,
    docsRoot: path.join(resolvedBbgRoot, 'docs'),
    contractsRoot: path.join(resolvedBbgRoot, 'packages', 'contracts')
  };
}

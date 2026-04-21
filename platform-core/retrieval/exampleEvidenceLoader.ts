import fs from 'node:fs';
import path from 'node:path';
import { getWorkspaceConfig } from '../workspace/workspaceConfig.ts';

function walkDir(root: string, maxDepth = 8): string[] {
  const out: string[] = [];
  const go = (cur: string, depth: number) => {
    if (depth > maxDepth || !fs.existsSync(cur)) return;
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const p = path.join(cur, entry.name);
      out.push(p);
      if (entry.isDirectory()) go(p, depth + 1);
    }
  };
  go(root, 0);
  return out;
}

/**
 * Carrega exemplos reais de código do BBG para alimentar o contexto do LLM.
 *
 * Limita a 50 arquivos front e 80 backend para não explodir o contexto.
 * A seleção é feita por extensão de arquivo, não por conteúdo.
 *
 * Os emissores (repoAwareCodeEmitter, featureDrivenEmitter) leem os primeiros
 * 1500 chars de cada arquivo como snippet de referência de padrões.
 */
export function loadExampleEvidence(featureType: string): {
  front: string[];
  backend: string[];
} {
  let bbgRoot: string;
  try {
    bbgRoot = getWorkspaceConfig().bbgRoot;
  } catch {
    return { front: [], backend: [] };
  }

  if (!fs.existsSync(bbgRoot)) return { front: [], backend: [] };

  const all = walkDir(bbgRoot, 8);

  const front = all
    .filter((p) => p.includes('apps/front-web') && (p.endsWith('.svelte') || p.endsWith('.ts')))
    .filter((p) => !p.includes('/build/') && !p.includes('/node_modules/'))
    .slice(0, 50);

  const backend = all
    .filter((p) => p.includes('services') && p.endsWith('.go'))
    .filter((p) => !p.includes('_test.go'))
    .slice(0, 80);

  return { front, backend };
}

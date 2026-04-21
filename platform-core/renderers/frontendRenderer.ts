/**
 * Frontend rendering is now done via LLM in agents/front-web-agent/featureDrivenEmitter.ts.
 *
 * This file is kept as a thin utility for deterministic stubs only.
 * Do NOT add static Svelte templates here.
 */

/**
 * Gera um stub de contrato TypeScript para tipos de front.
 * Usado como ponto de partida — o conteúdo real é preenchido pelo LLM.
 */
export function renderFrontContractStub(featureType: string, states: string[]): string {
  const typeName = featureType
    .split('_')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');

  return `// Auto-generated contract stub for ${featureType}
// Fill in real types after reviewing the backend contracts

export type ${typeName}State = ${states.map((s) => `'${s}'`).join(' | ')};

export type ${typeName}Props = {
  state: ${typeName}State;
};
`;
}

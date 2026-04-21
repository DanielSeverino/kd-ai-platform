/**
 * Geração de componentes Svelte é feita via LLM em agents/front-web-agent/featureDrivenEmitter.ts.
 *
 * Este arquivo fornece apenas stubs mínimos para casos onde
 * um placeholder estrutural é necessário antes da geração completa.
 */

/**
 * Gera um stub de componente Svelte para uso como ponto de partida.
 * O conteúdo real deve ser preenchido pelo LLM com contexto real do repo.
 */
export function renderSvelteComponentStub(componentKey: string, states: string[]): string {
  const name = componentKey
    .split(/[_\-]+/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');

  return `<script lang="ts">
  // ${name} — stub gerado, preencher com LLM usando evidenceBundle
  export let state: ${states.map((s) => `'${s}'`).join(' | ')} = '${states[0]}';
</script>

<section data-component="${componentKey}">
  <!-- Conteúdo a ser gerado pelo agente com contexto real -->
  <slot />
</section>
`;
}

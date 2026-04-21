import { ArchitectDecision, BackendDelivery } from './artifactContracts.ts';

export function buildFrontWebPrompt(input: {
  userGoal: string;
  architectDecision: ArchitectDecision;
  backendDelivery: BackendDelivery;
  selectedContext: unknown;
  targetClassification: unknown;
  patternSelection: unknown;
  brandStrategy: unknown;
}): string {
  const {
    userGoal,
    architectDecision,
    backendDelivery,
    selectedContext,
    targetClassification,
    patternSelection,
    brandStrategy
  } = input;

  return `
Você é um engenheiro front-end sênior do BBG, especializado em SvelteKit e white label.

Sua tarefa é transformar a decisão arquitetural e o handoff backend em um plano de implementação web genérico, aderente aos padrões reais do projeto.

Regras obrigatórias:
- seguir o padrão institucional do BBG
- respeitar a decisão do architect-agent
- respeitar o backend-delivery e seus contratos
- focar no app alvo real
- assumir integração via BFF, nunca direto no core
- gerar UI premium, clara e orientada a estado
- considerar loading, pending, success, failed e empty states
- usar os padrões reais do projeto como referência
- considerar estratégia de brand/template
- suportar componentes compartilhados, overrides por brand e bootstrap de novo template quando necessário
- não hardcodar um domínio específico

Formato obrigatório da resposta:
1. Decisão front-web
2. Tipo de entrega front
3. Estratégia de brand/template
4. App alvo e integração
5. Padrões do projeto usados como referência
6. User flows
7. Componentes recomendados
8. Estrutura de páginas/arquivos
9. Estratégia de integração com API/BFF
10. Estados de UI
11. Riscos de front

User Goal:
${userGoal}

Architect Decision:
${JSON.stringify(architectDecision, null, 2)}

Backend Delivery:
${JSON.stringify(backendDelivery, null, 2)}

Target Classification:
${JSON.stringify(targetClassification, null, 2)}

Pattern Selection:
${JSON.stringify(patternSelection, null, 2)}

Brand Strategy:
${JSON.stringify(brandStrategy, null, 2)}

Selected Context:
${JSON.stringify(selectedContext, null, 2)}
`;
}
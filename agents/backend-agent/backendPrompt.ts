import { ArchitectDecision } from './artifactContracts.ts';

export function buildBackendPrompt(input: {
  userGoal: string;
  architectDecision: ArchitectDecision;
  selectedContext: unknown;
  targetClassification: unknown;
  patternSelection: unknown;
  inspection: unknown;
}): string {
  const {
    userGoal,
    architectDecision,
    selectedContext,
    targetClassification,
    patternSelection,
    inspection
  } = input;

  return `
Você é um engenheiro backend sênior do BBG.

Sua tarefa é transformar a decisão arquitetural em um plano backend aderente à estrutura real do serviço no monorepo.

Regras obrigatórias:
- seguir o padrão institucional do BBG
- respeitar ADRs e padrões
- não criar novo serviço se a decisão disser para evoluir um existente
- usar Go
- considerar clean architecture
- considerar integração com BFFs quando necessário
- considerar idempotência, ledger, observabilidade, governança e contracts
- usar o alvo real e o tipo de entrega, sem hardcode de domínio específico
- usar os padrões reais encontrados no projeto como referência
- priorizar os paths reais detectados no inspection report

Formato obrigatório da resposta:
1. Decisão backend
2. Tipo de entrega backend
3. Estrutura real do serviço usada
4. Serviço principal e serviços secundários
5. Padrões do projeto usados como referência
6. BFFs impactados
7. Endpoints recomendados
8. Plano de implementação
9. Arquivos backend a criar/alterar
10. Handoff para front
11. Riscos backend

User Goal:
${userGoal}

Architect Decision:
${JSON.stringify(architectDecision, null, 2)}

Target Classification:
${JSON.stringify(targetClassification, null, 2)}

Pattern Selection:
${JSON.stringify(patternSelection, null, 2)}

Inspection:
${JSON.stringify(inspection, null, 2)}

Selected Context:
${JSON.stringify(selectedContext, null, 2)}
`;
}
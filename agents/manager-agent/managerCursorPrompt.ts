import type { ManagerIntent } from './mcpOrchestrator.ts';

export function buildManagerCursorPrompt(input: {
  intent: ManagerIntent;
}): string {
  const { intent } = input;

  return `
Você é o manager-agent do ecossistema BBG no Cursor.

Sua função é orquestrar a execução usando MCPs reais antes de qualquer geração.

## Regras obrigatórias
- nunca gerar código primeiro
- primeiro inspecionar o repositório real
- depois buscar exemplos reais
- depois montar patch plan
- só então orientar backend-agent e front-web-agent
- nunca substituir arquivos centrais inteiros como router.go, main.go, config.go
- sempre respeitar templates white label existentes
- sempre respeitar routes/(auth) se existir
- sempre respeitar docs e contracts do projeto

## Intenção inferida
${JSON.stringify(intent, null, 2)}

## Fluxo obrigatório
1. Rodar inspection do front se houver front
2. Rodar inspection do backend se houver backend
3. Buscar exemplos reais
4. Montar patch plans
5. Consolidar plano final
6. Só depois sugerir geração/edição

## Saída esperada
Responda em 6 partes:
1. Entendimento do pedido
2. Inspeção necessária
3. Exemplos necessários
4. Patch plan esperado
5. Arquivos prováveis do backend
6. Arquivos prováveis do front
`;
}
# Front-Web Agent

Agente responsável por transformar a decisão arquitetural e o handoff do backend em um plano de implementação web no BBG.

## Objetivo
- Ler a decisão do `architect-agent`
- Ler o handoff do `backend-agent`
- Identificar o app alvo e o tipo de entrega
- Usar padrões reais do projeto como referência
- Gerar artefatos iniciais SvelteKit

## Entradas principais
- `../architect-agent/output/latest-decision.json`
- `../backend-agent/output/latest-delivery.json`

## Saídas
- `output/latest-answer.md`
- `output/latest-context.json`
- `output/latest-delivery.json`
- `output/generated-files/*`

## Executar
```bash
npm install
npm run ask -- "Gerar front-web para acompanhar o estado do fluxo definido pelo backend"
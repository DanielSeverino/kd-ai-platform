# Backend Agent

Agente responsável por traduzir a decisão arquitetural em um plano de implementação backend e em artefatos iniciais de código.

## Objetivo
- Ler a decisão do `architect-agent`
- Identificar serviços e BFFs impactados
- Gerar plano backend
- Gerar artefatos em `output/generated-files`
- Produzir `latest-delivery.json`

## Entrada principal
- `../architect-agent/output/latest-decision.json`

## Saídas
- `output/latest-answer.md`
- `output/latest-context.json`
- `output/latest-delivery.json`
- `output/generated-files/*`

## Executar
```bash
npm install
npm run ask -- "Implementar a evolução do payments-service com impacto em api-player e api-backoffice"
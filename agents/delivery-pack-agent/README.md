# Delivery Pack Agent

Responsável por consolidar a execução completa dos agentes em um pacote de entrega aplicável ao monorepo BBG.

## Objetivo
Ler os artefatos do manager, architect, backend e front-web e gerar:
- pacote consolidado
- resumo executivo
- mapa de patch de repositório
- base para apply/PR

## Entradas
- `../manager-agent/output/latest-run.json`
- `../architect-agent/output/latest-decision.json`
- `../backend-agent/output/latest-delivery.json`
- `../front-web-agent/output/latest-delivery.json`

## Saídas
- `output/latest-pack.json`
- `output/latest-summary.md`
- `output/history/*`

## Executar
```bash
npm install
npm run build-pack
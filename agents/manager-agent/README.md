# Manager Agent

Orquestrador do `kd-ai-platform`.

## Objetivo
Receber uma solicitação do usuário, criar um `AgentRequest`, acionar o `architect-agent` por subprocesso e consolidar a execução em artefatos próprios.

## Características
- independente
- CLI própria
- não depende de import direto do `architect-agent`
- trabalha por artefatos

## Entrada
Pergunta textual via terminal.

## Saída
- `output/latest-run.json`
- `output/latest-summary.md`
- histórico em `output/history/`

## Executar
```bash
npm install
npm run ask -- "Como devo evoluir o serviço de pagamentos no BBG?"
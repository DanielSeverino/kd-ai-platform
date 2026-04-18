# Orchestrator

## Objetivo
Definir o papel do orquestrador da KD AI Platform.

## Responsabilidades
O orquestrador será responsável por:
- receber a solicitação inicial;
- classificar a natureza da demanda;
- buscar o contexto mínimo necessário;
- acionar os agentes corretos;
- controlar o fluxo de estados;
- consolidar as saídas;
- encaminhar o resultado para revisão.

## Fluxo inicial do MVP
1. entrada de solicitação;
2. análise do Manager Agent;
3. validação técnica do Architect Agent;
4. execução controlada pelo Backend Agent;
5. validação pelo QA Agent;
6. consolidação final.

## Regras do fluxo
- nenhuma etapa crítica deve seguir sem evidência suficiente;
- falhas devem interromper o fluxo em vez de mascarar erro;
- toda decisão importante deve ser registrada;
- o fluxo deve favorecer revisão humana e rastreabilidade.

## Escopo inicial
No início, o orquestrador será documental e operacionalmente simples. Ele ainda não precisa implementar toda a automação final; precisa primeiro refletir corretamente o fluxo, os papéis e os limites do MVP.

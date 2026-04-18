# Agents

## Objetivo
Definir os agentes que compõem a KD AI Platform, seus limites, responsabilidades e tipo de saída esperada.

## Agentes do MVP

### Manager Agent
Responsável por:
- receber a solicitação;
- classificar a demanda;
- montar o plano inicial;
- acionar os agentes corretos;
- consolidar a resposta final.

Saídas esperadas:
- resumo da tarefa;
- plano de execução;
- checklist da entrega.

### Architect Agent
Responsável por:
- consultar ADRs e padrões do BBG;
- avaliar impacto arquitetural;
- definir estratégia técnica;
- delimitar o escopo de mudança.

Saídas esperadas:
- decisão técnica;
- riscos;
- proposta de implementação;
- sugestão de ADR quando necessário.

### Backend Agent
Responsável por:
- atuar em mudanças de backend sob escopo delimitado;
- propor alterações em serviços, BFFs ou contratos quando autorizado;
- produzir código e testes relacionados.

Saídas esperadas:
- patch/diff;
- notas técnicas;
- testes associados.

### QA Agent
Responsável por:
- validar critérios mínimos;
- sugerir ou criar testes automatizados;
- apontar riscos de regressão;
- apoiar validação funcional.

Saídas esperadas:
- checklist de QA;
- cenários de teste;
- evidências de validação.

## Regras gerais
- nenhum agente atua fora do escopo recebido;
- nenhum agente acessa segredo bruto;
- nenhum agente realiza merge automático no MVP;
- nenhuma mudança crítica segue sem revisão humana;
- toda saída relevante deve ser rastreável.

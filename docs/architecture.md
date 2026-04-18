# Architecture

## Arquitetura alvo
A KD AI Platform será um control plane de agentes que opera de forma separada do monorepo BBG, consumindo contexto e ferramentas por integrações controladas.

## Contexto observado no BBG
Com base no monorepo atual, o BBG possui:
- serviços Go para domínios centrais, integrações, risco, leitura e APIs;
- apps web em SvelteKit (`front-web` e `control-panel`);
- apps mobile em Flutter (Versão Nativa do front-web);
- contratos, SDKs, shared libs e observability em `packages/`;
- documentação arquitetural e ADRs já maduros;
- infraestrutura local via docker compose e base para k8s/terraform.

## Princípios arquiteturais herdados do BBG
A plataforma de agentes deve respeitar os princípios já explícitos no BBG, incluindo:
- ledger como fonte da verdade;
- idempotência obrigatória em mutações;
- audit trail persistente;
- segregação entre control plane e public read plane;
- cache e leitura pública como parte do design;
- segredos nunca no browser;
- decisões importantes devem virar documentação/ADR.

## Componentes principais da KD AI Platform

### 1. Portal de solicitação
Ponto de entrada para feature requests, bugs, tarefas técnicas e refactors.

### 2. Orchestrator
Responsável por:
- classificar a solicitação;
- buscar contexto;
- convocar agentes;
- acompanhar estados;
- consolidar a saída final.

### 3. Agents
Agentes especializados por função, começando por:
- manager;
- architect;
- backend;
- qa.

### 4. MCP Layer
Camada de integração com ferramentas e contexto, inicialmente planejada para:
- repositório BBG;
- documentação e ADRs;
- CI/CD;
- observabilidade;
- catálogos internos.

### 5. Policies Layer
Camada de regras para controlar:
- o que cada agente pode ler;
- o que cada agente pode alterar;
- o que exige aprovação humana;
- o que é proibido no MVP.

### 6. Audit Layer
Registro de decisões, planos, ações automatizadas, evidências de teste e artefatos gerados.

## Fluxo arquitetural do MVP
1. O usuário pede uma mudança.
2. O Manager Agent classifica a demanda.
3. O Architect Agent consulta ADRs, docs e padrões do BBG.
4. O Architect Agent define a estratégia da implementação.
5. O Backend Agent atua apenas no escopo permitido.
6. O QA Agent gera e valida critérios mínimos.
7. O Orchestrator consolida a saída para revisão humana.

## Limites arquiteturais do MVP
No MVP inicial:
- não haverá deploy automático em produção;
- não haverá apply automático de infraestrutura;
- não haverá escrita irrestrita em todo o monorepo;
- não haverá acesso de agentes a segredos brutos;
- não haverá autonomia total sem aprovação humana.

## Relação com o Control Plane do BBG
A KD AI Platform deve refletir o mesmo rigor já adotado no BBG para o control plane:
- governança explícita;
- roles claras;
- auditoria persistente;
- mutações controladas;
- possibilidade de two-man rule para ações críticas futuramente.

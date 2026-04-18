# KD AI Platform

Plataforma interna de agentes de IA para acelerar o desenvolvimento do ecossistema BBG com segurança, governança e aderência arquitetural.

## Objetivo
Este repositório é o **control plane dos agentes** que irão apoiar a evolução do monorepo BBG.

O papel da plataforma **não é substituir** o repositório principal do BBG, e sim:
- orquestrar agentes especializados;
- conectar os agentes ao monorepo BBG de forma controlada;
- aplicar padrões de arquitetura, segurança, qualidade e documentação;
- auditar ações automatizadas;
- reduzir retrabalho e drift arquitetural.

## Relação com o BBG
O BBG é a plataforma-alvo. A estrutura atual observada no monorepo inclui:
- `services/`: serviços Go de domínio e BFFs;
- `apps/front-web`: frontend white label em SvelteKit;
- `apps/control-panel`: painel operacional em SvelteKit;
- `packages/`: contratos, SDKs, shared libs, observability e UI kit;
- `infra/`: compose local, k8s e scripts de infraestrutura;
- `docs/`: arquitetura, ADRs, padrões, operações, runbooks e prompts.

A plataforma de agentes deve trabalhar **sobre esse contexto real**, respeitando os guardrails já definidos no BBG.

## Princípios fundadores
- **Segurança primeiro**: segredos nunca em prompts nem em browser.
- **Arquitetura antes de código**: toda mudança relevante deve respeitar ADRs e padrões existentes.
- **Produção desde o dia 1**: sem automação “experimental” em caminhos críticos.
- **Auditoria obrigatória**: toda ação automatizada relevante deve ser rastreável.
- **Contexto mínimo**: o agente recebe apenas o necessário para a tarefa.
- **Humano no controle**: merge, produção, segredos e mudanças críticas exigem aprovação.

## Escopo do MVP
O MVP inicial desta plataforma terá foco em quatro agentes:
- **Manager Agent**: recebe a demanda e monta o plano;
- **Architect Agent**: valida aderência ao BBG e define estratégia técnica;
- **Backend Agent**: implementa mudanças de backend em escopo controlado;
- **QA Agent**: valida critérios, testes e regressão básica.

## Fora do escopo inicial
Neste primeiro ciclo, a plataforma **não** irá:
- fazer deploy automático em produção;
- aplicar terraform automaticamente;
- acessar segredos brutos;
- realizar merge automático em branches protegidas;
- alterar o monorepo inteiro sem escopo delimitado.

## Estrutura deste repositório
- `docs/`: visão, arquitetura, roadmap e materiais fundadores;
- `agents/`: definição dos agentes e seus contratos;
- `mcp/`: catálogo dos servidores MCP planejados;
- `policies/`: políticas de segurança, aprovação e governança;
- `orchestrator/`: visão da orquestração dos agentes e do fluxo de trabalho.

## Próximo objetivo
Subir a fundação documental da plataforma e, em seguida, definir a primeira integração controlada com o repositório BBG.

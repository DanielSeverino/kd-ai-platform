# Agent Contracts — Shared Types

Este documento define os contratos comuns de entrada e saída entre os agentes do `kd-ai-platform`.

## Objetivo

Permitir que os agentes:
- funcionem de forma independente
- tenham interfaces padronizadas
- troquem artefatos sem acoplamento forte
- possam ser orquestrados pelo `manager-agent`

---

## Princípios

1. Todo agente deve poder rodar sozinho.
2. Todo agente deve gerar artefatos legíveis por humanos e máquinas.
3. Todo handoff entre agentes deve ocorrer por arquivos versionáveis e estáveis.
4. O `manager-agent` é o orquestrador, não o executor técnico.
5. O `architect-agent` define a direção.
6. O `backend-agent` traduz a direção em implementação backend.
7. O `front-web-agent` traduz a direção em implementação visual/web.
8. Todos os contratos devem carregar `requestId`.

---

## Contratos principais

### 1. AgentRequest
Entrada padrão para qualquer agente orquestrado.

Campos principais:
- `requestId`
- `createdAt`
- `source`
- `userGoal`
- `scope`
- `constraints`
- `contextRefs`

---

### 2. ArchitectDecision
Saída formal do `architect-agent`.

Campos principais:
- `decision.action`
- `decision.target`
- `architectureImpact`
- `implementationIntent`
- `risks`
- `openQuestions`
- `confidence`

---

### 3. BackendDelivery
Saída formal do `backend-agent`.

Campos principais:
- `delivery.mode`
- `primaryTarget`
- `secondaryTargets`
- `needsFrontend`
- `needsBFFChanges`
- `implementationPlan`
- `apiSurface`
- `frontendHandoff`
- `confidence`

---

### 4. FrontendDelivery
Saída formal do `front-web-agent`.

Campos principais:
- `delivery.mode`
- `targetApp`
- `requiresApiIntegration`
- `uiPlan`
- `implementationPlan`
- `dataContractsUsed`
- `confidence`

---

### 5. ManagerRun
Registro consolidado do `manager-agent`.

Campos principais:
- `routing`
- `inputs`
- `outputs`
- `status`
- `finalSummary`

---

## Valores padronizados

### decision.action
Valores permitidos:
- `evolve-existing-service`
- `create-new-service`
- `create-new-module`
- `extend-bff`
- `no-action-recommended`
- `insufficient-context`

### implementationIntent.backend.mode
Valores permitidos:
- `evolve`
- `create`
- `extend`
- `refactor`
- `none`

### implementationIntent.frontend.mode
Valores permitidos:
- `create-or-evolve-screen`
- `create-screen`
- `evolve-screen`
- `none`

### delivery.mode
Valores permitidos:
- `evolve`
- `create`
- `extend`
- `refactor`

### confidence.level
Valores permitidos:
- `high`
- `medium`
- `low`

### manager status
Valores permitidos:
- `pending`
- `running`
- `completed`
- `completed-with-warnings`
- `failed`
- `blocked`

---

## Artefatos obrigatórios por agente

### architect-agent
Obrigatórios:
- `output/latest-answer.md`
- `output/latest-context.json`
- `output/latest-decision.json`

### backend-agent
Obrigatórios:
- `output/latest-answer.md`
- `output/latest-context.json`
- `output/latest-delivery.json`
- `output/generated-files/*`

### front-web-agent
Obrigatórios:
- `output/latest-answer.md`
- `output/latest-context.json`
- `output/latest-delivery.json`
- `output/generated-files/*`

### manager-agent
Obrigatórios:
- `output/latest-run.json`
- `output/latest-summary.md`

---

## Handoff entre agentes

### Manager → Architect
Entrada:
- `AgentRequest`

Saída esperada:
- `ArchitectDecision`

---

### Architect → Backend
Entrada:
- `ArchitectDecision`

Campos relevantes:
- `decision.action`
- `decision.target`
- `architectureImpact.servicesImpacted`
- `architectureImpact.suggestedBFFTargets`
- `implementationIntent.backend`

---

### Architect + Backend → Front-Web
Entrada:
- `ArchitectDecision`
- `BackendDelivery`

Campos relevantes:
- `implementationIntent.frontend`
- `frontendHandoff.required`
- `frontendHandoff.appTarget`
- `frontendHandoff.uiUseCases`
- `frontendHandoff.dataContracts`
- `frontendHandoff.bffDependencies`

---

### Todos → Manager
O `manager-agent` lê:
- `latest-decision.json`
- `latest-delivery.json`
- `latest-answer.md`
- `latest-context.json`

E consolida em:
- `latest-run.json`
- `latest-summary.md`

---

## Convenções de path

Os agentes devem preferir paths relativos versionáveis.

Exemplos:
- `../../integrations/github/output/bbg-institutional-context.json`
- `../architect-agent/output/latest-decision.json`
- `../backend-agent/output/latest-delivery.json`

---

## Convenções de generated-files

Os agentes técnicos devem gerar artefatos em:
- `output/generated-files/...`

Exemplos:
- `output/generated-files/payments-service/handler.go`
- `output/generated-files/front-web/routes/payments/+page.svelte`

---

## Observação importante

Os schemas JSON validam estrutura mínima.
Eles não substituem:
- revisão arquitetural
- validação semântica
- aderência real ao BBG

Eles existem para garantir contrato mínimo estável entre agentes.
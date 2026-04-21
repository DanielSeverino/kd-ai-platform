# Refactor Notes v2 — Full Agent Pipeline

## O que mudou em relação ao v1

### Problema resolvido
No v1, o orchestrator só fazia a Fase 1 (classificação + MCP) e depois parava,
forçando você a rodar cada agente manualmente. Isso contradizia o propósito
de "agent factory".

### Solução v2
Um único comando (`orchestrator/npm run run`) orquestra TODAS as 3 fases:
Fase 1 (MCP) → Fase 2 (Planner) → Fase 3 (Manager executando todos os agentes).

## Novos arquivos

### `platform-core/inspection/recommendationBuilder.ts`
Builder compartilhado que gera `recommendedFiles` para inspection agents
baseado no **feature model**, não em hardcode de auth.
**Isso corrige o bug silencioso**: mesmo com um feature model correto
para payments, os inspection agents antigos recomendavam `login_handler.go`.

### `agents/manager-agent/managerAgent.ts` (reescrito)
Executa o workflow plan do planner em paralelo onde possível.
Faz runtime check do design-layout-agent:
roda SE `featureModel.needsDesignHandoff=true` E não há componente
existente detectado pelo front-web-inspection-agent.

### `agents/planner-agent/plannerAgent.ts` (reescrito)
Agora recebe o feature model completo (não mais regex sobre o goal).
Design-alignment é condicional, repo-apply só com flag.

### `orchestrator/managerOrchestrator.ts` (reescrito)
Agora invoca planner-agent e manager-agent em sequência após a Fase MCP.
Aceita flag `--apply`.

## Arquivos modificados

### `agents/front-web-inspection-agent/`
- `strategyBuilder.ts` — usa `buildFrontRecommendedFiles` do platform-core
- `repoScanner.ts` — busca por keywords do feature model, não só auth
- `artifactContracts.ts` — campos renomeados (`authRelatedRoutes` → `featureRelatedRoutes`)
- `frontWebInspectionAgent.ts` — lê `feature-model.latest.json` do orchestrator

### `agents/backend-inspection-agent/`
- `strategyBuilder.ts` — usa platform-core, não regex
- `backendInspectionAgent.ts` — lê feature model, não faz regex sobre goal
- Removido: `inferTargets()` com 12 service names hardcoded

### `agents/design-layout-agent/designLayoutAgent.ts`
- Lê inspection do front-web-inspection-agent (fonte real)
- Template overrides vêm da inspeção, não hardcoded
- Paths resolvidos por env var

### `agents/delivery-pack-agent/deliveryPackAgent.ts`
- Agora lê `workflow-plan.latest.json` (novo) em vez de `workflow-state.json` (removido)

### `agents/repo-apply-agent/`
- `repoApplyAgent.ts` — paths via env var, fail graceful se pack vazio
- `fileApplier.ts` — sourcePath agora absoluto, gerencia fonte ausente

### Todos os `package.json`
- Scripts usam `node --import tsx` (fix para Node 22 com ESM nativo)
- `dotenv-cli` em todos para carregar `.env.workspace`

### Todos os `tsconfig.json`
- `module: NodeNext`, `moduleResolution: NodeNext` (compatível com tsx/Node 22)

## Novo fluxo de output

```
orchestrator/output/
  feature-model.latest.json           ← fase 1
  evidence-bundle.latest.json         ← fase 1
  front-patch-plan.latest.json        ← fase 1
  backend-patch-plan.latest.json      ← fase 1
  workflow-plan.latest.json           ← fase 2 (NOVO)
  latest-design-handoff.json          ← fase 3 (condicional)
  history/                            ← auditoria
    feature-model.{timestamp}.json
    ...

agents/architect-agent/output/
  latest-decision.json
  latest-answer.md
  latest-context.json

agents/front-web-inspection-agent/output/
  latest-inspection.json

agents/backend-inspection-agent/output/
  latest-inspection.json

agents/backend-agent/output/
  latest-delivery.json
  latest-answer.md
  generated-files/services/...        ← Go gerado

agents/front-web-agent/output/
  latest-delivery.json
  latest-answer.md
  generated-files/apps/front-web/...  ← Svelte gerado

agents/delivery-pack-agent/output/
  latest-pack.json
  latest-summary.md

agents/manager-agent/output/
  latest-run.json                     ← status de cada task

agents/repo-apply-agent/output/       ← só com --apply
  latest-preview.json
  latest-apply-report.json
```

## Como testar

```bash
cd orchestrator

# Teste 1 — Auth (completo, com front e back)
npm run run -- "implementar login com 2FA e esqueci minha senha"

# Teste 2 — Payments (valida que não é só auth)
npm run run -- "adicionar depósito via PIX"

# Teste 3 — Wallet (backend only, sem rota)
npm run run -- "endpoint para consultar saldo da wallet"

# Teste 4 — Frontend only
npm run run -- "criar página de promoções"

# Teste 5 — Apply no repo
npm run run -- --apply "implementar cadastro de player"
```

Cada teste valida um caminho diferente:
- **Teste 1**: feature-type=auth_flow, front+back, templates, multiple BFFs
- **Teste 2**: feature-type=payment_flow, serviço diferente (não auth)
- **Teste 3**: needsRoutes=false, só backend-agent roda
- **Teste 4**: primaryService=null, só front-web-agent roda
- **Teste 5**: repo-apply-agent é acionado no fim

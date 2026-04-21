# KD AI Platform v2 — AGENTS.md

Control plane para agentes de IA que geram código de qualidade no repositório BBG.

## Missão

- Inspecionar antes de gerar.
- Buscar exemplos reais antes de editar.
- Preferir patch plans a substituição completa de arquivos.
- Preferir `review-first` em vez de sobrescrita arriscada.
- Tratar docs e contratos como parte da entrega.

## Fluxo completo

```
npm run run -- "seu goal"
   │
   ▼
┌─────────────────────────────────────────────────────┐
│ [Fase 1] Orchestrator: classifica + MCPs            │
│   - featureClassifier → feature-model.json          │
│   - inspect_front_web + inspect_backend_service     │
│   - find_front_examples + find_backend_examples     │
│   - build_front_patch_plan + build_backend_plan     │
│   → evidence-bundle.json                            │
│   → front-patch-plan.json + backend-patch-plan.json │
└─────────────────────┬───────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────┐
│ [Fase 2] Planner-agent                              │
│   Lê o feature model e monta workflow-plan.json     │
│   com tasks ordenadas por dependência.              │
│   Adiciona task de design-alignment só se necessário│
│   e task de repo-apply só se --apply foi passado.   │
└─────────────────────┬───────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────┐
│ [Fase 3] Manager-agent                              │
│   Executa o workflow plan em paralelo onde possível.│
│                                                     │
│   ┌─ architect-agent (sempre primeiro)              │
│   │                                                 │
│   ├─ front-web-inspection-agent ┐ paralelo          │
│   ├─ backend-inspection-agent   ┘                   │
│   │                                                 │
│   ├─ design-layout-agent (condicional)              │
│   │   roda SE needsDesignHandoff=true E             │
│   │   não há componente existente no front          │
│   │                                                 │
│   ├─ backend-agent        ┐ paralelo                │
│   ├─ front-web-agent      ┘                         │
│   │                                                 │
│   ├─ delivery-pack-agent (consolida)                │
│   │                                                 │
│   └─ repo-apply-agent (só se --apply)               │
└─────────────────────────────────────────────────────┘
```

Todo o fluxo é orquestrado por um único comando no diretório `orchestrator/`.

## Como usar

### Setup (primeira vez)

```bash
# 1. Configure o workspace
cp .env.workspace.example .env.workspace
# Edite com os paths reais

# 2. Instale dependências em todos os agentes
cd orchestrator && npm install
cd ../agents/manager-agent && npm install
cd ../planner-agent && npm install
cd ../architect-agent && npm install
cd ../front-web-inspection-agent && npm install
cd ../backend-inspection-agent && npm install
cd ../design-layout-agent && npm install
cd ../backend-agent && npm install
cd ../front-web-agent && npm install
cd ../delivery-pack-agent && npm install
cd ../repo-apply-agent && npm install

# MCPs
cd ../../mcp/servers/repo-inspection && npm install
cd ../example-finder && npm install
cd ../patch-orchestrator && npm install
```

### Uso diário

```bash
cd orchestrator

# Geração sem aplicar no BBG (padrão)
npm run run -- "implementar login com 2FA"

# Geração E aplicação automática no BBG
npm run run -- --apply "adicionar depósito via PIX"
```

### Saída esperada

Artefatos intermediários:
- `orchestrator/output/feature-model.latest.json` — classificação
- `orchestrator/output/evidence-bundle.latest.json` — inspeção real
- `orchestrator/output/front-patch-plan.latest.json` — paths do front
- `orchestrator/output/backend-patch-plan.latest.json` — paths do backend
- `orchestrator/output/workflow-plan.latest.json` — plano completo de tasks

Código gerado:
- `agents/backend-agent/output/generated-files/services/...` — Go
- `agents/front-web-agent/output/generated-files/apps/front-web/...` — Svelte

Sumário final:
- `agents/manager-agent/output/latest-run.json` — status de cada task
- `agents/delivery-pack-agent/output/latest-pack.json` — consolidado
- `agents/delivery-pack-agent/output/latest-summary.md` — resumo humano
- `agents/repo-apply-agent/output/latest-apply-report.json` — só com --apply

## Regras invioláveis

- Nunca sobrescrever arquivo protegido com conteúdo gerado
  (`router.go`, `main.go`, `config.go`, `handlers.go`, `+layout.svelte`,
  `hooks.server.ts`, `template-registry.ts`).
- Nunca produzir placeholder `TODO` em arquivos `create-new-file`.
- Nunca criar backend fora da estrutura descoberta do serviço.
- Nunca criar rota nova no front se já existe o route group correto.
- Sempre gerar overrides de template quando existirem templates no repo.
- Sempre rodar o orchestrator antes de rodar agentes isolados — os agentes
  dependem dos outputs do orchestrator.

## Arquitetura de agentes

### Orchestrator (entry point)
`orchestrator/` — um único comando (`npm run run`) que coordena todas as fases.

### Agentes de domínio
- **architect-agent** — valida decisões arquiteturais contra ADRs
- **planner-agent** — monta workflow plan a partir do feature model
- **manager-agent** — executa o workflow plan em paralelo
- **front-web-inspection-agent** — inspeciona `apps/front-web` no BBG
- **backend-inspection-agent** — inspeciona serviço backend no BBG
- **design-layout-agent** — gera design handoff (só quando necessário)
- **backend-agent** — gera Go via LLM com contexto real
- **front-web-agent** — gera Svelte via LLM com contexto real
- **delivery-pack-agent** — consolida entregas
- **repo-apply-agent** — aplica no BBG (com preview em arquivos protegidos)

### MCP servers
Usados pelo orchestrator na Fase 1 e disponíveis no Cursor:
- **repo-inspection** — `inspect_front_web`, `inspect_backend_service`, `list_templates`
- **example-finder** — `find_front_examples`, `find_backend_examples`
- **patch-orchestrator** — `build_front_patch_plan`, `build_backend_patch_plan`, `classify_patch_risk`

### Platform-core
Biblioteca interna compartilhada:
- **feature-model/** — classificação de features (12 domínios)
- **inspection/** — builder de recommendations feature-aware (sem hardcode de auth)
- **planners/** — geradores de patch plan
- **quality/** — protected files, no-TODO gate, apply validator
- **retrieval/** — loaders de evidência
- **workspace/** — resolvers cross-platform

## Definition of done

Uma mudança backend ou frontend só é considerada completa quando:
- [ ] Feature foi classificada pelo orchestrator
- [ ] Inspeções front e backend rodaram contra o repo real
- [ ] Exemplos reais foram retirados do repo
- [ ] Patch plans foram construídos da inspeção (não hardcoded)
- [ ] Código foi gerado pelo LLM com contexto real
- [ ] Nenhum placeholder TODO em arquivos gerados
- [ ] Impacto em docs/contratos foi avaliado
- [ ] Operações arriscadas ficaram `review-first`

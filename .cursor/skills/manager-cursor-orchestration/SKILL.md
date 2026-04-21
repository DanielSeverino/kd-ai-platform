# Manager Cursor Orchestration

## Purpose
Guide the Cursor agent to orchestrate BBG work using real MCP tools and real repo inspection before generating any code.

## Mandatory first step
Before ANY code generation, check if these files exist in `orchestrator/output/`:
- `feature-model.latest.json`
- `evidence-bundle.latest.json`
- `front-patch-plan.latest.json` or `backend-patch-plan.latest.json`

If they don't exist, tell the user to run:
```bash
cd orchestrator && npm run run -- "describe your feature here"
```

## Workflow (when orchestrator output exists)
1. Read `feature-model.latest.json` — understand the feature type, primary service, BFFs
2. Read `evidence-bundle.latest.json` — understand the real repo structure
3. Read the relevant patch plan — use the exact paths listed
4. Use MCP tools to validate or refine (inspection, examples, patch plan)
5. Generate code based on the patch plan paths and real context
6. Never invent paths outside what was found in inspection

## MCP tool usage by feature type

### Auth / login / 2FA / password
- `repo-inspection.inspect_front_web`
- `repo-inspection.list_templates`
- `repo-inspection.inspect_backend_service` (auth-service, api-wl, api-backoffice)
- `example-finder.find_front_examples`
- `example-finder.find_template_override_examples`
- `example-finder.find_backend_examples`
- `patch-orchestrator.build_front_patch_plan`
- `patch-orchestrator.build_backend_patch_plan`

### Payments / deposits / PIX
- `repo-inspection.inspect_backend_service` (payments-service, api-player)
- `repo-inspection.inspect_front_web`
- `example-finder.find_backend_examples`
- `example-finder.find_front_examples`
- `patch-orchestrator.build_backend_patch_plan`
- `patch-orchestrator.build_front_patch_plan`

### Any other feature
- Follow the inspectionChecklist in `feature-model.latest.json`

## Hard rules
- Never replace `router.go`, `main.go`, `config.go`, `handlers.go` fully
- Never replace `+layout.svelte`, `hooks.server.ts`, `template-registry.ts` fully
- Never invent file paths — use only what was found in inspection
- Never generate code with TODO placeholders
- Docs and contracts are part of the delivery

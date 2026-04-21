# Orchestrator Migration

O orchestrator passa a publicar artefatos canônicos para os agentes:
- feature-model.latest.json
- evidence-bundle.latest.json
- front-patch-plan.latest.json
- backend-patch-plan.latest.json
- latest-workflow-state.json

Esses artefatos substituem a dependência direta de paths ad hoc e respostas hardcoded por domínio.

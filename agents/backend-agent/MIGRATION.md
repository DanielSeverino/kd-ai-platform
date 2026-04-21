# Backend Agent Migration

Este agent passa a consumir como fonte principal:
- orchestrator/output/feature-model.latest.json
- orchestrator/output/evidence-bundle.latest.json
- orchestrator/output/backend-patch-plan.latest.json
- orchestrator/output/latest-design-handoff.json
- orchestrator/output/latest-workflow-state.json

Ele deixa de inferir componentes fixos e passa a renderizar artefatos a partir do feature model e patch plan.

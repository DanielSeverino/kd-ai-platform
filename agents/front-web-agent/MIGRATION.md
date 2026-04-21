# Front-Web Agent Migration

Este agent passa a consumir como fonte principal:
- orchestrator/output/feature-model.latest.json
- orchestrator/output/evidence-bundle.latest.json
- orchestrator/output/front-patch-plan.latest.json
- orchestrator/output/latest-design-handoff.json
- orchestrator/output/latest-workflow-state.json

A geração agora é orientada por feature model + design handoff + patch plan, e não por emitters hardcoded por domínio.

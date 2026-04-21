# Front-Web Agent Migration Guide

## New inputs
The front-web-agent should consume these workspace artifacts first:

- `orchestrator/output/feature-model.latest.json`
- `orchestrator/output/evidence-bundle.latest.json`
- `orchestrator/output/front-patch-plan.latest.json`
- `agents/design-layout-agent/output/latest-design-handoff.json`

## Rules
- do not hardcode feature names like LoginModal or DepositForm in the agent core
- derive component names from the design handoff + feature model
- derive routes from the front patch plan
- derive template overrides from inspection + design handoff
- use repo examples to mirror API/store/style patterns already present in `apps/front-web`

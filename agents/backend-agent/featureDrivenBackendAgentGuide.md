# Backend Agent Migration Guide

## New contract
The backend-agent should stop inferring files directly from hardcoded feature names and instead consume:

1. `orchestrator/output/feature-model.latest.json`
2. `orchestrator/output/evidence-bundle.latest.json`
3. `orchestrator/output/backend-patch-plan.latest.json`
4. `agents/design-layout-agent/output/latest-design-handoff.json` (optional)

## Expected behavior
- read the feature model first
- anchor generation in backend examples from the evidence bundle
- generate only artifacts present in the backend patch plan
- block automatic application if generated output contains TODO
- treat router files as snippet-only / review-first

## Migration order
1. wire `featureDrivenInputLoader.ts`
2. use `featureDrivenPlanAdapter.ts` to build the implementation plan
3. keep legacy prompt only as explanatory output, not as source of truth
4. make generated file paths match the patch plan exactly

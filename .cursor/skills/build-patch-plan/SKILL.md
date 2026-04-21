# Skill: build-patch-plan

## Purpose
Build a patch plan grounded in real repo inspection results.
Never build a patch plan without running inspection first.

## Required inputs (from inspection)
- `targetRouteRoot` — from `frontInspection.strategy.targetRouteRoot`
- `templateNames` — from `frontInspection.strategy.templateNames`
- `primaryService` — from `featureModel.primaryService`
- `bffs` — from `featureModel.bffs`
- `feature` — the user goal or feature description

## How to build
1. Call `patch-orchestrator.build_front_patch_plan` with real `targetRouteRoot` and `templates`
2. Call `patch-orchestrator.build_backend_patch_plan` with real `primaryService` and `bffs`
3. For each item, call `patch-orchestrator.classify_patch_risk`
4. Write the results to `orchestrator/output/front-patch-plan.latest.json` and `backend-patch-plan.latest.json`

## Required outputs per patch item
- `targetFile` — full relative path from BBG repo root
- `operation` — `create-new-file`, `insert-into-existing-file`, or `review-first`
- `reason` — why this file is being touched
- `risk` — `low`, `medium`, or `high`

## Never do
- Invent a path that wasn't confirmed by inspection
- Set operation to `create-new-file` for a protected file
- Skip BFF router insertions when BFFs are in the feature model

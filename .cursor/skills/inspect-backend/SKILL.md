# Inspect Backend

## When to use
Before generating any backend code for a BBG service.

## Steps
1. Call `repo-inspection.inspect_backend_service` with the primary service name from `feature-model.latest.json`
2. Include BFFs from `featureModel.bffs` as `secondaryServices`
3. Read `highlights.handlerFiles` — these are analogues to follow
4. Read `highlights.routerFiles` — these are protected, use insert-only
5. Check `strategy.recommendedTargets` — these are the real insertion points

## Example call
```json
{
  "tool": "inspect_backend_service",
  "args": {
    "primaryService": "auth-service",
    "secondaryServices": ["api-wl", "api-backoffice"]
  }
}
```

## Output use
- `primary.files` → real file list, use as analogues
- `primary.highlights.handlerFiles` → reference these for new handler naming
- `primary.highlights.routerFiles` → insert-into-existing-file only, never replace
- `strategy.apiRoot` → where new handlers go

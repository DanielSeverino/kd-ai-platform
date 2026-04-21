# Skill: apply-patch-preview

## Purpose
Preview all patch items before any file is written to the BBG repo.
Never apply blindly — always show the full preview first.

## Required information per item
- `targetFile` — exact path in the BBG repo (must be in allowlist)
- `operation` — `create-new-file`, `insert-into-existing-file`, or `review-first`
- `risk` — output of `patch-orchestrator.classify_patch_risk`
- `content` — first 30 lines of the generated content
- `safeToApply` — boolean: true only if operation is not `review-first` and risk is not `high`

## Safety checks before preview
1. Path passes `pathGuards.isInvalidTarget()` → skip if invalid
2. File is not protected (`pathGuards.isProtectedTarget()`) unless operation is `insert-into-existing-file`
3. Content does not contain TODO if operation is `create-new-file`

## Output format
```
PREVIEW ITEM
  target:    services/auth-service/internal/httpapi/login_handler.go
  operation: create-new-file
  risk:      medium
  safe:      true
  preview:
    package httpapi
    ...
```

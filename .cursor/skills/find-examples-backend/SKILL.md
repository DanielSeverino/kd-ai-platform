# Skill: find-examples-backend

## Purpose
Find 3–5 analogous backend files from the real BBG repo before generating any Go code.
Never generate backend code without at least one real analogue to follow.

## How to use
Call `example-finder.find_backend_examples` with:
- `primaryService` — from `featureModel.primaryService`
- `bffs` — from `featureModel.bffs`
- `feature` — description of what is being built

## Priority order for analogues
1. Same service (`services/<primaryService>/internal/httpapi/`) — handlers of the same role
2. Same BFF (`services/<bff>/internal/httpapi/`) — router patterns for registration
3. Same package/role in any service — handler, client, usecase, repository
4. `packages/contracts/` — existing shared types to reuse

## What to extract from each analogue
- Package name (`package httpapi`, `package server`)
- Import paths used (especially internal packages)
- Error handling pattern (`w.WriteHeader`, `json.NewEncoder`)
- Request/response struct naming convention
- How the handler is registered in router.go

## Output use
Feed the extracted patterns directly to the LLM prompt in `repoAwareCodeEmitter.ts`.
The emitter reads the first 1500 chars of each file as a code snippet reference.

## Never do
- Use a file from a different monorepo as analogue
- Copy code from an analogue without adapting to the real target structure
- Skip finding analogues and go straight to generation

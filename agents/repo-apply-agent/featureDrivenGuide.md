# Repo Apply Migration Guide

## Mandatory validation
- backend targets must start with `services/`
- front targets must start with `apps/front-web/`
- shared contracts must start with `packages/contracts/`
- docs must start with `docs/`
- reject duplicate targets
- reject TODO-containing source files
- never auto-replace protected files

## Protected files
- router.go
- main.go
- config.go
- central handlers.go

## Safe modes
- create-new-file
- insert-into-existing-file
- review-first

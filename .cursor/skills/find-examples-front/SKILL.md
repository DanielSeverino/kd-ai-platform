# Skill: find-examples-front

## Purpose
Find 3–5 analogous Svelte/SvelteKit files from the real BBG repo before generating any frontend code.
Never generate Svelte code without at least one real analogue to follow.

## How to use
Call `example-finder.find_front_examples` with:
- `feature` — description of what is being built (e.g. "login form with 2FA")

For template overrides also call:
Call `example-finder.find_template_override_examples` with:
- `feature` — same description

## Priority order for analogues
1. Same route group — `src/routes/(auth)/` for auth features, `src/routes/(app)/` for app features
2. Same template family — `src/lib/core/templates/<template>/components/` for overrides
3. Same UI primitive — form, modal, card, list — from `src/lib/components/`
4. Same API client pattern — from `src/lib/api/`

## What to extract from each analogue
- Svelte `<script lang="ts">` imports and store usage
- Props interface pattern (`export let ...`)
- API call pattern (`import { client } from '$lib/api/client'`)
- CSS variable usage (`--color-*`, `--space-*`, `--radius-*`)
- Template override structure (how base is imported and overridden)

## Output use
Feed the extracted patterns directly to the LLM prompt in `featureDrivenEmitter.ts`.
The emitter reads the first 1500 chars of each Svelte file as a code snippet reference.

## Never do
- Use a file from outside `apps/front-web/` as analogue
- Invent a component name that doesn't follow the existing naming convention
- Generate a shared component without checking if one already exists in `src/lib/components/`
- Generate a template override without first listing templates via `repo-inspection.list_templates`

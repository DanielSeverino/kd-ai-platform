# Inspect Front Web

## When to use
Before generating any Svelte/SvelteKit code for apps/front-web.

## Steps
1. Call `repo-inspection.inspect_front_web` with the user goal
2. Call `repo-inspection.list_templates` to get all white-label templates
3. Read the results before proposing any file path

## Example call
```json
{
  "tool": "inspect_front_web",
  "args": {
    "userGoal": "implement login with 2FA"
  }
}
```

## Key output fields
- `strategy.targetRouteRoot` → where to place route files (e.g. `src/routes/(auth)`)
- `strategy.shouldUseExistingAuthGroup` → if true, never create a new auth route group
- `strategy.templateNames` → all existing templates — generate overrides for each
- `authRoutes` → existing auth routes, check for conflicts before creating
- `apiFiles` → existing API files to reuse (client patterns)
- `sharedComponents` → existing shared components to compose from

## Rules
- If `strategy.shouldUseExistingAuthGroup` is true → use `routes/(auth)`, never invent a new group
- If `templates` is non-empty → always generate template overrides, never just shared base
- Never touch `+layout.svelte` or `template-registry.ts`

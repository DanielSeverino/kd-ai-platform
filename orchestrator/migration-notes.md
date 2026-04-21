# Migration Notes

## Workspace mode
Keep `kd-ai-platform` and `igaming` as separate repositories inside the same parent folder or workspace.
Do not merge the repositories physically.

## New flow
1. workflow orchestrator runs
2. mcp results are bridged into:
   - feature-model.latest.json
   - evidence-bundle.latest.json
   - front-patch-plan.latest.json
   - backend-patch-plan.latest.json
3. backend-agent and front-web-agent consume those files
4. repo-apply-agent validates targets before any apply

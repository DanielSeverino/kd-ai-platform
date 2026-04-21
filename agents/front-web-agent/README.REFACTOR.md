# Refactor notes for front-web-agent

The front-web-agent must no longer hardcode feature-specific components.
It should:
1. Load workflow-state and mcp-results.
2. Build a FeatureModel using platform-core/feature-model.
3. Build component/route/template plans using platform-core/planners.
4. Use design handoff when available.
5. Render artifacts via platform-core/renderers.

# Refactor notes for backend-agent

The backend-agent must:
1. Load workflow-state and mcp-results.
2. Build a FeatureModel using platform-core/feature-model.
3. Build backend/contracts/docs patch plans using platform-core/planners.
4. Use example evidence from platform-core/retrieval.
5. Render handlers/contracts/docs via platform-core/renderers.
6. Never apply TODO-based files.

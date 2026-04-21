# Orchestrator refactor notes

The orchestrator should treat workflow-state as source of truth and persist mcp-results per task.
The agents should resolve inputs from workflow-state first, then local latest-* files as fallback.

#!/usr/bin/env bash
# Instala dependências em todos os agentes, orchestrator e MCPs.
# Rode a partir da raiz do kd-ai-platform.

set -e

echo "=== Installing dependencies ==="

# Orchestrator
echo ""
echo "→ orchestrator"
(cd orchestrator && npm install)

# Agents
for agent in \
  manager-agent \
  planner-agent \
  architect-agent \
  front-web-inspection-agent \
  backend-inspection-agent \
  design-layout-agent \
  backend-agent \
  front-web-agent \
  delivery-pack-agent \
  repo-apply-agent; do
  if [ -d "agents/$agent" ]; then
    echo ""
    echo "→ agents/$agent"
    (cd "agents/$agent" && npm install)
  fi
done

# MCPs
for mcp in repo-inspection example-finder patch-orchestrator; do
  if [ -d "mcp/servers/$mcp" ]; then
    echo ""
    echo "→ mcp/servers/$mcp"
    (cd "mcp/servers/$mcp" && npm install)
  fi
done

echo ""
echo "=== All dependencies installed ==="

import fs from 'node:fs';
import path from 'node:path';
import { getWorkspaceConfig } from '../workspace/workspaceConfig.ts';

/**
 * Carrega evidência de design do design-layout-agent.
 * Retorna null se o agente não estiver configurado — não bloqueia o fluxo.
 */
export function loadDesignEvidence(): {
  designAgentRoot: string | null;
  latestHandoff: string | null;
} {
  let platformRoot: string;
  try {
    platformRoot = getWorkspaceConfig().platformRoot;
  } catch {
    return { designAgentRoot: null, latestHandoff: null };
  }

  const designAgentRoot = path.join(platformRoot, 'agents', 'design-layout-agent');
  const handoffPath = path.join(platformRoot, 'orchestrator', 'output', 'latest-design-handoff.json');

  return {
    designAgentRoot: fs.existsSync(designAgentRoot) ? designAgentRoot : null,
    latestHandoff: fs.existsSync(handoffPath) ? handoffPath : null
  };
}

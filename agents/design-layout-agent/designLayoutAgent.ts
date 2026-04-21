import fs from 'node:fs';
import path from 'node:path';
import type { DesignHandoff } from './artifactContracts.ts';

function readJsonIfExists<T>(filePath: string): T | null {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return null;
  }
}

function resolveOrchestratorOutputDir(): string {
  if (process.env.ORCHESTRATOR_OUTPUT_DIR) return path.resolve(process.env.ORCHESTRATOR_OUTPUT_DIR);
  if (process.env.KD_AI_PLATFORM_ROOT) {
    return path.resolve(process.env.KD_AI_PLATFORM_ROOT, 'orchestrator', 'output');
  }
  return path.resolve(process.cwd(), '../../orchestrator/output');
}

function resolvePlatformRoot(): string {
  if (process.env.KD_AI_PLATFORM_ROOT) return path.resolve(process.env.KD_AI_PLATFORM_ROOT);
  return path.resolve(process.cwd(), '../..');
}

function writeJson(filePath: string, data: unknown): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

/**
 * Reads the front-web inspection produced by front-web-inspection-agent.
 * This is the real inspection output, not the MCP one.
 */
function loadFrontInspection(): {
  strategy?: { targetRouteRoot?: string | null; templateNames?: string[] };
  findings?: { templates?: Array<{ name: string }> };
} | null {
  const filePath = path.resolve(
    resolvePlatformRoot(),
    'agents',
    'front-web-inspection-agent',
    'output',
    'latest-inspection.json'
  );
  return readJsonIfExists(filePath);
}

export async function runDesignLayoutAgent(userGoal: string): Promise<void> {
  console.log('\n=== DESIGN LAYOUT AGENT ===\n');

  const featureModel = readJsonIfExists<{
    requestId?: string;
    featureType?: string;
    targetApp?: string;
    entities?: string[];
  }>(path.join(resolveOrchestratorOutputDir(), 'feature-model.latest.json'));

  if (!featureModel) {
    throw new Error(
      'feature-model.latest.json não encontrado. Execute o orchestrator primeiro.'
    );
  }

  const frontInspection = loadFrontInspection();

  const targetApp = featureModel.targetApp ?? 'front-web';
  const routeGroup = frontInspection?.strategy?.targetRouteRoot ?? null;

  // Templates vêm da inspeção real do front — não hardcoded, não vazio
  const templateOverrides =
    frontInspection?.strategy?.templateNames ??
    frontInspection?.findings?.templates?.map((t) => t.name) ??
    [];

  const handoff: DesignHandoff = {
    requestId: featureModel.requestId ?? `req-${new Date().toISOString().replace(/[:.]/g, '-')}`,
    generatedAt: new Date().toISOString(),
    featureType: featureModel.featureType ?? 'unknown_feature',
    targetApp,
    routeGroup,
    visualDirectives: {
      layoutPattern: 'feature-driven-layout',
      interactionPattern: 'stateful-flow',
      tokenUsage: {
        spacing: 'var(--space-4, 16px)',
        radius: 'var(--radius-3, 12px)',
        typography: 'var(--font-body, inherit)',
        color: 'var(--color-surface-primary, #fff)'
      }
    },
    componentDirectives: (featureModel.entities ?? []).map((entity: string) => ({
      componentKey: entity,
      variant: templateOverrides.length > 0 ? 'shared-with-overrides' : 'shared-only'
    })),
    templateOverrides,
    figmaRef: process.env.FIGMA_FILE_URL ?? null
  };

  // Escreve em orchestrator/output/ (consumido pelo front-web-agent)
  const orchestratorOutput = path.join(resolveOrchestratorOutputDir(), 'latest-design-handoff.json');
  writeJson(orchestratorOutput, handoff);

  // Escreve também no output local do agente (histórico)
  const localOutput = path.resolve(process.cwd(), 'output', 'latest-design-handoff.json');
  writeJson(localOutput, handoff);

  console.log(`Feature type:        ${handoff.featureType}`);
  console.log(`Target app:          ${handoff.targetApp}`);
  console.log(`Route group:         ${handoff.routeGroup ?? '(none)'}`);
  console.log(`Template overrides:  ${templateOverrides.length} template(s)`);
  console.log(`Component directives: ${handoff.componentDirectives.length} entity(ies)`);
  console.log(`Figma ref:           ${handoff.figmaRef ?? '(none)'}`);
  console.log('');
  console.log(`✅ ${orchestratorOutput}`);
  console.log(`✅ ${localOutput}`);
  console.log('');
}

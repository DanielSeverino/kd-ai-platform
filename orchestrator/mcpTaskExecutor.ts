import fs from 'node:fs';
import path from 'node:path';
import { callMcpTool, safeToolText } from './mcpClient.ts';
import type { WorkflowTask } from './artifactContracts.ts';

function ensureOutputDir(): string {
  const dir = path.resolve(process.cwd(), 'output', 'mcp-results');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function buildResultPath(taskId: string): string {
  return path.join(ensureOutputDir(), `${taskId}.json`);
}

/**
 * Lê o output de uma task anterior pelo taskId.
 * Permite que tasks downstream consumam resultados de tasks upstream.
 */
function readTaskOutput(taskId: string): unknown | null {
  const filePath = buildResultPath(taskId);
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

/**
 * Lê o feature model atual do orchestrator output.
 * Fonte de verdade para todos os executores de task.
 */
function readCurrentFeatureModel(): {
  primaryService?: string | null;
  bffs?: string[];
  featureType?: string;
} | null {
  const filePath = path.resolve(process.cwd(), 'output', 'feature-model.latest.json');
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

/**
 * Lê a inspeção de front produzida pela task upstream (t-003 por convenção,
 * ou qualquer task com tipo 'frontend_inspection').
 */
function readFrontInspectionOutput(allTaskIds: string[]): unknown | null {
  // Tenta por IDs conhecidos, em ordem de prioridade
  for (const taskId of allTaskIds) {
    const data = readTaskOutput(taskId);
    if (data && (data as { strategy?: unknown }).strategy) {
      return data;
    }
  }
  return null;
}

function getRepoRoot(): string | undefined {
  return process.env.BBG_REPO_ROOT
    ? path.resolve(process.env.BBG_REPO_ROOT)
    : undefined;
}

export async function executeMcpTask(input: {
  task: WorkflowTask;
  goal: string;
  allTaskIds?: string[];
}): Promise<string> {
  const repoRoot = getRepoRoot();
  const featureModel = readCurrentFeatureModel();

  // Usa dados reais do feature model quando disponíveis
  const primaryService = featureModel?.primaryService ?? undefined;
  const bffs = featureModel?.bffs ?? [];
  const featureType = featureModel?.featureType ?? 'generic_feature';

  let rawResult: unknown;

  switch (input.task.type) {
    case 'frontend_inspection':
      rawResult = await callMcpTool({
        serverName: 'repo-inspection',
        toolName: 'inspect_front_web',
        args: { repoRoot, userGoal: input.goal }
      });
      break;

    case 'backend_inspection':
      if (!primaryService) {
        rawResult = { skipped: true, reason: 'No primary service in feature model' };
        break;
      }
      rawResult = await callMcpTool({
        serverName: 'repo-inspection',
        toolName: 'inspect_backend_service',
        args: { repoRoot, primaryService, secondaryServices: bffs }
      });
      break;

    case 'frontend_examples':
      rawResult = await callMcpTool({
        serverName: 'example-finder',
        toolName: 'find_front_examples',
        args: { repoRoot, feature: input.goal }
      });
      break;

    case 'backend_examples':
      if (!primaryService) {
        rawResult = { skipped: true, reason: 'No primary service in feature model' };
        break;
      }
      rawResult = await callMcpTool({
        serverName: 'example-finder',
        toolName: 'find_backend_examples',
        args: { repoRoot, primaryService, bffs, feature: input.goal }
      });
      break;

    case 'frontend_patch_plan': {
      // Lê dados reais da inspeção front produzida pela task upstream
      const frontInspection = readFrontInspectionOutput(input.allTaskIds ?? []) as {
        strategy?: { targetRouteRoot?: string; templateNames?: string[] };
        templates?: Array<{ name: string }>;
      } | null;

      const targetRouteRoot = frontInspection?.strategy?.targetRouteRoot ?? null;
      const templates =
        frontInspection?.strategy?.templateNames ??
        frontInspection?.templates?.map((t) => t.name) ??
        [];

      rawResult = await callMcpTool({
        serverName: 'patch-orchestrator',
        toolName: 'build_front_patch_plan',
        args: { targetRouteRoot, templates, feature: input.goal }
      });
      break;
    }

    case 'backend_patch_plan':
      if (!primaryService) {
        rawResult = { skipped: true, reason: 'No primary service in feature model' };
        break;
      }
      rawResult = await callMcpTool({
        serverName: 'patch-orchestrator',
        toolName: 'build_backend_patch_plan',
        args: { primaryService, bffs, feature: input.goal }
      });
      break;

    default:
      throw new Error(`Task type is not MCP-backed: ${input.task.type}`);
  }

  const normalized = safeToolText(rawResult);
  const outputPath = buildResultPath(input.task.taskId);
  fs.writeFileSync(outputPath, JSON.stringify(normalized, null, 2), 'utf8');

  return outputPath;
}

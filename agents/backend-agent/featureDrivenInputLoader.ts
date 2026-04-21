import fs from 'node:fs';
import path from 'node:path';

function readJsonIfExists<T>(filePath: string): T | null {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch (err) {
    throw new Error(`Failed to parse JSON at ${filePath}: ${err}`);
  }
}

/**
 * Resolve o diretório output/ do orchestrator.
 *
 * Ordem de prioridade:
 * 1. ORCHESTRATOR_OUTPUT_DIR (env var explícita)
 * 2. KD_AI_PLATFORM_ROOT/orchestrator/output
 * 3. Relativo ao cwd: ../../orchestrator/output (convenção monorepo)
 */
function resolveOrchestratorOutputDir(): string {
  if (process.env.ORCHESTRATOR_OUTPUT_DIR) {
    return path.resolve(process.env.ORCHESTRATOR_OUTPUT_DIR);
  }
  if (process.env.KD_AI_PLATFORM_ROOT) {
    return path.resolve(process.env.KD_AI_PLATFORM_ROOT, 'orchestrator', 'output');
  }
  return path.resolve(process.cwd(), '../../orchestrator/output');
}

function resolveOrchestratorFile(name: string): string {
  return path.join(resolveOrchestratorOutputDir(), name);
}

export type FeatureModel = {
  requestId: string;
  featureType: string;
  domain: string;
  targetApp: string;
  primaryService: string | null;
  bffs: string[];
  entities: string[];
  flows: string[];
  states: string[];
  apiDependencies: string[];
  templateStrategy: string;
  needsRoutes: boolean;
  needsContracts: boolean;
  needsDocsUpdate: boolean;
  needsDesignHandoff: boolean;
  classificationConfidence?: string;
  classificationReasons?: string[];
};

export function loadFeatureModel(): { content: FeatureModel | null; path: string | null } {
  const filePath = resolveOrchestratorFile('feature-model.latest.json');
  return {
    content: readJsonIfExists<FeatureModel>(filePath),
    path: fs.existsSync(filePath) ? filePath : null
  };
}

export function loadEvidenceBundle(): { content: unknown | null; path: string | null } {
  const filePath = resolveOrchestratorFile('evidence-bundle.latest.json');
  return {
    content: readJsonIfExists<unknown>(filePath),
    path: fs.existsSync(filePath) ? filePath : null
  };
}

export function loadBackendPatchPlan(): { content: unknown | null; path: string | null } {
  const filePath = resolveOrchestratorFile('backend-patch-plan.latest.json');
  return {
    content: readJsonIfExists<unknown>(filePath),
    path: fs.existsSync(filePath) ? filePath : null
  };
}

export function loadFrontPatchPlan(): { content: unknown | null; path: string | null } {
  const filePath = resolveOrchestratorFile('front-patch-plan.latest.json');
  return {
    content: readJsonIfExists<unknown>(filePath),
    path: fs.existsSync(filePath) ? filePath : null
  };
}

export function loadDesignHandoff(): { content: unknown | null; path: string | null } {
  const filePath = resolveOrchestratorFile('latest-design-handoff.json');
  return {
    content: readJsonIfExists<unknown>(filePath),
    path: fs.existsSync(filePath) ? filePath : null
  };
}

export function loadWorkflowState(): { content: unknown | null; path: string | null } {
  const filePath = resolveOrchestratorFile('latest-workflow-state.json');
  return {
    content: readJsonIfExists<unknown>(filePath),
    path: fs.existsSync(filePath) ? filePath : null
  };
}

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

export function loadFeatureModel(): { content: Record<string, unknown> | null; path: string | null } {
  const filePath = resolveOrchestratorFile('feature-model.latest.json');
  return {
    content: readJsonIfExists<Record<string, unknown>>(filePath),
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

import fs from 'node:fs';
import path from 'node:path';
import type {
  ManagerRun,
  ArchitectDecision,
  BackendDelivery,
  FrontendDelivery
} from './artifactContracts.ts';

function readJson<T>(filePath: string): T {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Required file not found: ${filePath}`);
  }

  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
}

function safeReadJson<T>(filePath: string | null): T | null {
  if (!filePath) return null;
  if (!fs.existsSync(filePath)) return null;

  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
}

export function loadManagerRun() {
  const filePath = path.resolve(process.cwd(), '../manager-agent/output/latest-run.json');

  if (!fs.existsSync(filePath)) {
    return {
      run: null,
      path: null
    };
  }

  return {
    run: readJson<ManagerRun>(filePath),
    path: filePath
  };
}

export function loadArchitectDecision(pathFromManager: string | null) {
  return safeReadJson<ArchitectDecision>(pathFromManager);
}

export function loadBackendDelivery(pathFromManager: string | null) {
  return safeReadJson<BackendDelivery>(pathFromManager);
}

export function loadFrontendDelivery(pathFromManager: string | null) {
  return safeReadJson<FrontendDelivery>(pathFromManager);
}

export function loadWorkflowState() {
  const filePath = path.resolve(process.cwd(), '../../orchestrator/output/latest-workflow-state.json');

  if (!fs.existsSync(filePath)) {
    return {
      workflow: null,
      path: null
    };
  }

  return {
    workflow: readJson<any>(filePath),
    path: filePath
  };
}

export function loadBackendPatchPlan() {
  const filePath = path.resolve(process.cwd(), '../backend-agent/output/latest-patch-plan.json');

  if (!fs.existsSync(filePath)) {
    return {
      patchPlan: null,
      path: null
    };
  }

  return {
    patchPlan: readJson<any>(filePath),
    path: filePath
  };
}
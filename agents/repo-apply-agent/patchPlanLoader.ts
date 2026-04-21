import fs from 'node:fs';
import path from 'node:path';
import type { BackendPatchPlan } from './artifactContracts.ts';

export function loadBackendPatchPlan(): {
  plan: BackendPatchPlan | null;
  path: string | null;
} {
  const filePath = path.resolve(process.cwd(), '../backend-agent/output/latest-patch-plan.json');

  if (!fs.existsSync(filePath)) {
    return {
      plan: null,
      path: null
    };
  }

  return {
    plan: JSON.parse(fs.readFileSync(filePath, 'utf8')) as BackendPatchPlan,
    path: filePath
  };
}
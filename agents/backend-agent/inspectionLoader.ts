import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import type { BackendInspection } from './artifactContracts.ts';

function envOrDefault(name: string, fallback: string): string {
  return process.env[name]?.trim() || fallback;
}

export function loadBackendInspection(): {
  inspection: BackendInspection | null;
  path: string | null;
} {
  const outputDir = envOrDefault(
    'BACKEND_INSPECTION_OUTPUT_PATH',
    '../backend-inspection-agent/output'
  );

  const filePath = path.resolve(process.cwd(), outputDir, 'latest-inspection.json');

  if (!fs.existsSync(filePath)) {
    return {
      inspection: null,
      path: null
    };
  }

  return {
    inspection: JSON.parse(fs.readFileSync(filePath, 'utf8')) as BackendInspection,
    path: filePath
  };
}
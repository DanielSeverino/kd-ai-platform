import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import type { ArchitectDecision, BackendDelivery } from './artifactContracts.ts';

function envOrDefault(name: string, fallback: string): string {
  return process.env[name]?.trim() || fallback;
}

function readJsonFile<T>(relativePath: string): T {
  const filePath = path.resolve(process.cwd(), relativePath);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Required file not found: ${filePath}`);
  }

  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
}

export function loadArchitectDecision(): {
  decision: ArchitectDecision;
  path: string;
} {
  const outputDir = envOrDefault('ARCHITECT_OUTPUT_PATH', '../architect-agent/output');
  const filePath = path.resolve(process.cwd(), outputDir, 'latest-decision.json');

  if (!fs.existsSync(filePath)) {
    throw new Error(`Architect decision not found: ${filePath}`);
  }

  return {
    decision: JSON.parse(fs.readFileSync(filePath, 'utf8')) as ArchitectDecision,
    path: filePath
  };
}

export function loadBackendDelivery(): {
  delivery: BackendDelivery;
  path: string;
} {
  const outputDir = envOrDefault('BACKEND_OUTPUT_PATH', '../backend-agent/output');
  const filePath = path.resolve(process.cwd(), outputDir, 'latest-delivery.json');

  if (!fs.existsSync(filePath)) {
    throw new Error(`Backend delivery not found: ${filePath}`);
  }

  return {
    delivery: JSON.parse(fs.readFileSync(filePath, 'utf8')) as BackendDelivery,
    path: filePath
  };
}

export function loadInstitutionalContext(): unknown {
  return readJsonFile(
    envOrDefault(
      'INSTITUTIONAL_CONTEXT_PATH',
      '../../integrations/github/output/bbg-institutional-context.json'
    )
  );
}

export function loadProjectManifest(): unknown {
  return readJsonFile(
    envOrDefault(
      'PROJECT_MANIFEST_PATH',
      '../../integrations/github/output/bbg-project-manifest.json'
    )
  );
}
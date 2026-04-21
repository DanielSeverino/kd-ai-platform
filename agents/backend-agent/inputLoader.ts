import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import type { ArchitectDecision } from './artifactContracts.ts';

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
  const decisionPath = path.resolve(process.cwd(), outputDir, 'latest-decision.json');

  if (!fs.existsSync(decisionPath)) {
    throw new Error(`Architect decision not found: ${decisionPath}`);
  }

  const decision = JSON.parse(fs.readFileSync(decisionPath, 'utf8')) as ArchitectDecision;

  return {
    decision,
    path: decisionPath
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

export function loadDocumentCatalog(): unknown {
  return readJsonFile(
    envOrDefault(
      'DOCUMENT_CATALOG_PATH',
      '../../integrations/github/output/bbg-document-catalog.json'
    )
  );
}
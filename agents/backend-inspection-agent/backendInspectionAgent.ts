import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import type { BackendInspection } from './artifactContracts.ts';
import { findServiceRoot, scanServiceStructure } from './repoScanner.ts';
import { buildBackendInspectionStrategy } from './strategyBuilder.ts';
import { saveInspection } from './saveInspection.ts';

function getRepoRoot(): string {
  const repoRoot = process.env.BBG_REPO_ROOT?.trim();

  if (!repoRoot) {
    throw new Error('BBG_REPO_ROOT environment variable is required');
  }

  if (!fs.existsSync(repoRoot)) {
    throw new Error(`Repo root not found: ${repoRoot}`);
  }

  return repoRoot;
}

function resolveOrchestratorFeatureModelPath(): string {
  if (process.env.ORCHESTRATOR_OUTPUT_DIR) {
    return path.resolve(process.env.ORCHESTRATOR_OUTPUT_DIR, 'feature-model.latest.json');
  }
  if (process.env.KD_AI_PLATFORM_ROOT) {
    return path.resolve(
      process.env.KD_AI_PLATFORM_ROOT,
      'orchestrator',
      'output',
      'feature-model.latest.json'
    );
  }
  return path.resolve(process.cwd(), '../../orchestrator/output/feature-model.latest.json');
}

type FeatureModel = {
  featureType: string;
  domain: string;
  primaryService: string | null;
  bffs: string[];
  flows: string[];
};

function loadFeatureModel(): FeatureModel {
  const filePath = resolveOrchestratorFeatureModelPath();
  if (!fs.existsSync(filePath)) {
    throw new Error(
      `feature-model.latest.json não encontrado em ${filePath}.\n` +
      'Execute o orchestrator antes do inspection agent.'
    );
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as FeatureModel;
}

function buildRequestId(): string {
  return `req-${new Date().toISOString().replace(/[:.]/g, '-')}`;
}

export async function runBackendInspectionAgent(userGoal: string): Promise<void> {
  console.log('\n=== BACKEND INSPECTION AGENT ===\n');

  const repoRoot = getRepoRoot();
  const featureModel = loadFeatureModel();

  if (!featureModel.primaryService) {
    console.warn(
      '⚠️  Feature model não indica primaryService — backend inspection será pulado.\n' +
      '   Isso é esperado para features puramente frontend (ex: frontend_feature).\n'
    );
    return;
  }

  const target = {
    primaryService: featureModel.primaryService,
    secondaryServices: featureModel.bffs
  };

  const primaryServiceRoot = findServiceRoot(repoRoot, target.primaryService);
  const primaryScan = scanServiceStructure(primaryServiceRoot);

  const bffStructures = target.secondaryServices.map((service) => {
    const root = findServiceRoot(repoRoot, service);
    const scan = scanServiceStructure(root);

    return {
      service,
      root,
      structure: scan.structure,
      files: scan.files
    };
  });

  const strategy = buildBackendInspectionStrategy({
    featureModel,
    primaryServiceRoot,
    primaryStructure: primaryScan.structure,
    primaryFiles: primaryScan.files,
    bffStructures
  });

  const inspection: BackendInspection = {
    requestId: buildRequestId(),
    generatedAt: new Date().toISOString(),
    agent: 'backend-inspection-agent',
    userGoal,
    repoRoot,
    featureType: featureModel.featureType,
    target,
    findings: {
      primaryServiceRoot: primaryServiceRoot
        ? path.relative(repoRoot, primaryServiceRoot).replace(/\\/g, '/')
        : null,
      primaryStructure: primaryScan.structure,
      primaryFiles: primaryScan.files,
      bffStructures: bffStructures.map((item) => ({
        service: item.service,
        root: item.root ? path.relative(repoRoot, item.root).replace(/\\/g, '/') : null,
        structure: item.structure,
        files: item.files
      }))
    },
    strategy
  };

  const saved = saveInspection(inspection);

  console.log(`Repo root: ${repoRoot}`);
  console.log(`Feature type: ${featureModel.featureType}`);
  console.log(`Primary service: ${target.primaryService}`);
  console.log(`Secondary services: ${target.secondaryServices.join(', ') || 'none'}`);
  console.log('');

  console.log('Primary structure highlights:');
  inspection.findings.primaryStructure
    .filter((item) =>
      ['cmd', 'internal', 'application', 'repository', 'api', 'contracts'].includes(item.kind)
    )
    .forEach((item) => console.log(`- ${item.path} (${item.kind})`));
  console.log('');

  console.log('Recommended files to create:');
  inspection.strategy.recommendedFilesToCreate.forEach((file) => console.log(`- ${file}`));
  console.log('');

  console.log('Recommended files to update:');
  inspection.strategy.recommendedFilesToUpdate.forEach((file) => console.log(`- ${file}`));
  console.log('');

  if (inspection.strategy.warnings.length > 0) {
    console.log('Warnings:');
    inspection.strategy.warnings.forEach((warning) => console.log(`- ${warning}`));
    console.log('');
  }

  console.log('Artifacts generated:');
  console.log(`- latest inspection: ${saved.latestInspectionPath}`);
  console.log(`- latest summary:    ${saved.latestSummaryPath}`);
  console.log(`- history inspection:${saved.historyInspectionPath}`);
  console.log(`- history summary:   ${saved.historySummaryPath}`);
  console.log('');
}

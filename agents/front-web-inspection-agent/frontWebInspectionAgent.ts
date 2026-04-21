import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import type { FrontWebInspection } from './artifactContracts.ts';
import { scanFrontWebStructure } from './repoScanner.ts';
import { buildInspectionStrategy } from './strategyBuilder.ts';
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
  flows: string[];
  entities: string[];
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

export async function runFrontWebInspectionAgent(userGoal: string): Promise<void> {
  console.log('\n=== FRONT-WEB INSPECTION AGENT ===\n');

  const repoRoot = getRepoRoot();
  const appRoot = path.join(repoRoot, 'apps', 'front-web');

  if (!fs.existsSync(appRoot)) {
    throw new Error(`Front-web app root not found: ${appRoot}`);
  }

  const featureModel = loadFeatureModel();

  console.log(`Repo root:    ${repoRoot}`);
  console.log(`App root:     ${appRoot}`);
  console.log(`Feature type: ${featureModel.featureType}`);
  console.log(`Domain:       ${featureModel.domain}`);
  console.log('');

  const findings = scanFrontWebStructure(appRoot, userGoal, featureModel);

  const strategy = buildInspectionStrategy({
    userGoal,
    repoRoot,
    appRoot,
    featureModel,
    routeGroups: findings.routeGroups,
    featureRelatedRoutes: findings.featureRelatedRoutes,
    sharedComponents: findings.sharedComponents,
    featureComponents: findings.featureComponents,
    templates: findings.templates
  });

  const inspection: FrontWebInspection = {
    requestId: buildRequestId(),
    generatedAt: new Date().toISOString(),
    agent: 'front-web-inspection-agent',
    userGoal,
    repoRoot,
    appRoot,
    featureType: featureModel.featureType,
    findings,
    strategy
  };

  const saved = saveInspection(inspection);

  console.log('Route groups found:');
  findings.routeGroups.forEach((item) => console.log(`- ${item.path}`));
  console.log('');

  console.log(`Routes related to feature ${featureModel.featureType}:`);
  findings.featureRelatedRoutes.forEach((item) => console.log(`- ${item.path}`));
  console.log('');

  console.log('Templates found:');
  findings.templates.forEach((template) => console.log(`- ${template.name}: ${template.path}`));
  console.log('');

  console.log('Recommended files:');
  strategy.recommendedFiles.forEach((file) => console.log(`- ${file}`));
  console.log('');

  if (strategy.warnings.length > 0) {
    console.log('Warnings:');
    strategy.warnings.forEach((warning) => console.log(`- ${warning}`));
    console.log('');
  }

  console.log('Artifacts generated:');
  console.log(`- latest inspection: ${saved.latestInspectionPath}`);
  console.log(`- latest summary:    ${saved.latestSummaryPath}`);
  console.log(`- history inspection:${saved.historyInspectionPath}`);
  console.log(`- history summary:   ${saved.historySummaryPath}`);
  console.log('');
}

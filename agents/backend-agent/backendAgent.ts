import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import {
  loadFeatureModel,
  loadEvidenceBundle,
  loadBackendPatchPlan,
  loadDesignHandoff,
  loadWorkflowState
} from './featureDrivenInputLoader.ts';
import { buildBackendExecutionPlan } from './featureDrivenPlanAdapter.ts';
import { renderBackendArtifacts } from './repoAwareCodeEmitter.ts';

function ensureDir(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeJson(filePath: string, data: unknown) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function writeText(filePath: string, data: string) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, data, 'utf8');
}

export async function runBackendAgent(userGoal: string): Promise<void> {
  console.log('\n=== BACKEND AGENT (FEATURE-DRIVEN + LLM) ===\n');

  const { content: featureModel, path: featureModelPath } = loadFeatureModel();
  const { content: evidenceBundle, path: evidenceBundlePath } = loadEvidenceBundle();
  const { content: backendPatchPlan, path: backendPatchPlanPath } = loadBackendPatchPlan();
  const { content: designHandoff, path: designHandoffPath } = loadDesignHandoff();
  const { content: workflowState, path: workflowStatePath } = loadWorkflowState();

  if (!featureModel) {
    throw new Error(
      'feature-model.latest.json não encontrado.\n' +
      'Execute o manager orchestrator primeiro: npm run run -- "seu goal"'
    );
  }
  if (!backendPatchPlan) {
    throw new Error(
      'backend-patch-plan.latest.json não encontrado.\n' +
      'Execute o manager orchestrator primeiro: npm run run -- "seu goal"'
    );
  }
  if (!evidenceBundle) {
    throw new Error(
      'evidence-bundle.latest.json não encontrado.\n' +
      'Execute o manager orchestrator primeiro: npm run run -- "seu goal"'
    );
  }

  const executionPlan = buildBackendExecutionPlan({ featureModel, backendPatchPlan });

  console.log(`Feature type:    ${featureModel.featureType}`);
  console.log(`Primary service: ${executionPlan.primaryService}`);
  console.log(`BFFs:            ${executionPlan.bffs.join(', ') || 'none'}`);
  console.log(`Create files:    ${executionPlan.createFiles.length}`);
  console.log(`Insert files:    ${executionPlan.insertFiles.length}`);
  console.log('');
  console.log('Gerando código com LLM baseado em inspeção real...\n');

  // Geração de código via LLM com contexto real do repo
  const rendered = await renderBackendArtifacts({
    plan: executionPlan,
    featureModel,
    evidenceBundle,
    goal: userGoal
  });

  const outputRoot = path.resolve(process.cwd(), 'output');
  const generatedRoot = path.join(outputRoot, 'generated-files');
  const contractsRoot = path.join(outputRoot, 'generated-contracts');
  const docsRoot = path.join(outputRoot, 'generated-docs');

  for (const file of rendered) {
    const targetRoot = file.relativePath.startsWith('packages/contracts/')
      ? contractsRoot
      : generatedRoot;
    const fullPath = path.join(targetRoot, file.relativePath);
    writeText(fullPath, file.content);
  }

  for (const docTarget of executionPlan.docsFiles ?? []) {
    writeText(
      path.join(docsRoot, docTarget),
      `# ${docTarget}\n\nFeature-driven documentation update — gerado a partir de: ${featureModel.featureType}\n`
    );
  }

  const delivery = {
    requestId: featureModel.requestId,
    generatedAt: new Date().toISOString(),
    agent: 'backend-agent',
    userGoal,
    featureModelRef: featureModelPath,
    evidenceBundleRef: evidenceBundlePath,
    backendPatchPlanRef: backendPatchPlanPath,
    designHandoffRef: designHandoffPath,
    workflowStateRef: workflowStatePath,
    primaryTarget: executionPlan.primaryService,
    bffs: executionPlan.bffs,
    implementationPlan: executionPlan,
    generatedArtifacts: rendered.map((f) => f.relativePath),
    docsArtifacts: executionPlan.docsFiles,
    contractArtifacts: executionPlan.contractFiles
  };

  writeJson(path.join(outputRoot, 'latest-delivery.json'), delivery);
  writeText(
    path.join(outputRoot, 'latest-answer.md'),
    [
      '# Backend Agent Delivery',
      '',
      `- Feature type: ${featureModel.featureType}`,
      `- Primary service: ${executionPlan.primaryService}`,
      `- Feature model: ${featureModelPath}`,
      `- Evidence bundle: ${evidenceBundlePath}`,
      `- Backend patch plan: ${backendPatchPlanPath}`,
      '',
      '## Generated files',
      '',
      ...rendered.map((f) => `- ${f.relativePath}`),
      '',
      '## Execution plan',
      '',
      '```json',
      JSON.stringify(executionPlan, null, 2),
      '```'
    ].join('\n')
  );

  console.log(`\n✅ ${rendered.length} arquivo(s) gerado(s) em output/generated-files/`);
  console.log(`   Delivery salvo em output/latest-delivery.json\n`);
}

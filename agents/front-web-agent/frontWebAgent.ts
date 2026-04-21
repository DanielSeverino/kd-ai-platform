import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import {
  loadFeatureModel,
  loadEvidenceBundle,
  loadFrontPatchPlan,
  loadDesignHandoff,
  loadWorkflowState
} from './featureDrivenInputLoader.ts';
import { buildFrontExecutionPlan } from './featureDrivenPlanAdapter.ts';
import { renderFrontArtifacts } from './featureDrivenEmitter.ts';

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

export async function runFrontWebAgent(userGoal: string): Promise<void> {
  console.log('\n=== FRONT-WEB AGENT (FEATURE-DRIVEN + LLM) ===\n');

  const { content: featureModel, path: featureModelPath } = loadFeatureModel();
  const { content: evidenceBundle, path: evidenceBundlePath } = loadEvidenceBundle();
  const { content: frontPatchPlan, path: frontPatchPlanPath } = loadFrontPatchPlan();
  const { content: designHandoff, path: designHandoffPath } = loadDesignHandoff();
  const { content: workflowState, path: workflowStatePath } = loadWorkflowState();

  if (!featureModel) {
    throw new Error(
      'feature-model.latest.json não encontrado.\n' +
      'Execute o manager orchestrator primeiro: cd orchestrator && npm run run -- "seu goal"'
    );
  }
  if (!frontPatchPlan) {
    throw new Error(
      'front-patch-plan.latest.json não encontrado.\n' +
      'Execute o manager orchestrator primeiro.'
    );
  }
  if (!evidenceBundle) {
    throw new Error(
      'evidence-bundle.latest.json não encontrado.\n' +
      'Execute o manager orchestrator primeiro.'
    );
  }

  const executionPlan = buildFrontExecutionPlan({ featureModel, frontPatchPlan, designHandoff });

  console.log(`Feature type:  ${featureModel.featureType}`);
  console.log(`Target app:    ${featureModel.targetApp}`);
  console.log(`Route files:   ${executionPlan.routeFiles.length}`);
  console.log(`Components:    ${executionPlan.componentFiles.length}`);
  console.log(`Overrides:     ${executionPlan.overrideFiles.length}`);
  console.log('');
  console.log('Gerando Svelte com LLM baseado em inspeção real...\n');

  // Geração via LLM com contexto real do repo
  const rendered = await renderFrontArtifacts({
    plan: executionPlan,
    featureModel,
    evidenceBundle,
    designHandoff,
    goal: userGoal
  });

  const outputRoot = path.resolve(process.cwd(), 'output');
  const generatedRoot = path.join(outputRoot, 'generated-files');

  for (const file of rendered) {
    writeText(path.join(generatedRoot, file.relativePath), file.content);
  }

  const delivery = {
    requestId: featureModel.requestId,
    generatedAt: new Date().toISOString(),
    agent: 'front-web-agent',
    userGoal,
    featureModelRef: featureModelPath,
    evidenceBundleRef: evidenceBundlePath,
    frontPatchPlanRef: frontPatchPlanPath,
    designHandoffRef: designHandoffPath,
    workflowStateRef: workflowStatePath,
    targetApp: featureModel.targetApp,
    implementationPlan: executionPlan,
    generatedArtifacts: rendered.map((f) => f.relativePath)
  };

  writeJson(path.join(outputRoot, 'latest-delivery.json'), delivery);
  writeText(
    path.join(outputRoot, 'latest-answer.md'),
    [
      '# Front-Web Agent Delivery',
      '',
      `- Feature type: ${featureModel.featureType}`,
      `- Feature model: ${featureModelPath}`,
      `- Evidence bundle: ${evidenceBundlePath}`,
      `- Front patch plan: ${frontPatchPlanPath}`,
      `- Design handoff: ${designHandoffPath ?? 'not provided'}`,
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

  console.log(`\n✅ ${rendered.length} arquivo(s) Svelte gerado(s) em output/generated-files/`);
  console.log(`   Delivery salvo em output/latest-delivery.json\n`);
}

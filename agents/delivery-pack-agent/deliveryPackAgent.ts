import fs from 'node:fs';
import path from 'node:path';
import { assembleFeatureDrivenPack } from './featureDrivenPackAssembler.ts';

function readJsonIfExists<T>(filePath: string): T | null {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return null;
  }
}

function resolveOrchestratorOutputDir(): string {
  if (process.env.ORCHESTRATOR_OUTPUT_DIR) return path.resolve(process.env.ORCHESTRATOR_OUTPUT_DIR);
  if (process.env.KD_AI_PLATFORM_ROOT) return path.resolve(process.env.KD_AI_PLATFORM_ROOT, 'orchestrator', 'output');
  return path.resolve(process.cwd(), '../../orchestrator/output');
}

function resolvePlatformRoot(): string {
  if (process.env.KD_AI_PLATFORM_ROOT) return path.resolve(process.env.KD_AI_PLATFORM_ROOT);
  return path.resolve(process.cwd(), '../..');
}

function writeJson(filePath: string, data: unknown) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

export async function runDeliveryPackAgent(): Promise<void> {
  console.log('\n=== DELIVERY PACK AGENT ===\n');

  const orchestratorDir = resolveOrchestratorOutputDir();
  const platformRoot = resolvePlatformRoot();

  // Workflow plan é a fonte de verdade do orchestrator+manager
  const workflowPlan = readJsonIfExists<any>(path.join(orchestratorDir, 'workflow-plan.latest.json'));
  const featureModel = readJsonIfExists<any>(path.join(orchestratorDir, 'feature-model.latest.json'));
  const backendPatchPlan = readJsonIfExists<any>(path.join(orchestratorDir, 'backend-patch-plan.latest.json'));
  const frontPatchPlan = readJsonIfExists<any>(path.join(orchestratorDir, 'front-patch-plan.latest.json'));
  const backendDelivery = readJsonIfExists<any>(
    path.join(platformRoot, 'agents/backend-agent/output/latest-delivery.json')
  );
  const frontDelivery = readJsonIfExists<any>(
    path.join(platformRoot, 'agents/front-web-agent/output/latest-delivery.json')
  );

  if (!workflowPlan && !featureModel) {
    throw new Error(
      'Nem workflow-plan.latest.json nem feature-model.latest.json foram encontrados.\n' +
      'Execute o orchestrator primeiro.'
    );
  }

  // Usa workflow plan como "workflow state" para o assembler
  const workflowState = workflowPlan ?? { requestId: featureModel?.requestId };

  const pack = assembleFeatureDrivenPack({
    workflowState,
    backendPatchPlan,
    frontPatchPlan,
    backendDelivery,
    frontDelivery
  });

  const outputDir = path.resolve(process.cwd(), 'output');
  writeJson(path.join(outputDir, 'latest-pack.json'), pack);
  fs.writeFileSync(
    path.join(outputDir, 'latest-summary.md'),
    [
      '# Delivery Pack Summary',
      '',
      `- Request ID: ${pack.requestId}`,
      `- Primary target: ${pack.summary.primaryTarget}`,
      `- Backend included: ${pack.summary.backendIncluded}`,
      `- Frontend included: ${pack.summary.frontendIncluded}`,
      `- Backend artifacts: ${pack.backendArtifacts.length}`,
      `- Frontend artifacts: ${pack.frontArtifacts.length}`,
      '',
      '## Backend artifacts',
      ...(pack.backendArtifacts.length > 0
        ? pack.backendArtifacts.map((f: string) => `- ${f}`)
        : ['_(none)_']),
      '',
      '## Frontend artifacts',
      ...(pack.frontArtifacts.length > 0
        ? pack.frontArtifacts.map((f: string) => `- ${f}`)
        : ['_(none)_'])
    ].join('\n'),
    'utf8'
  );

  console.log(
    `✅ Pack: ${pack.backendArtifacts.length} backend + ${pack.frontArtifacts.length} frontend artifacts`
  );
  console.log(`   output/latest-pack.json`);
  console.log(`   output/latest-summary.md\n`);
}

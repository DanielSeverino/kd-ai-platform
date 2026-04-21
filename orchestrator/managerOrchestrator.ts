import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import featureModelBuilder from '../platform-core/feature-model/featureModelBuilder.ts';
import { callMcpTool, safeToolText } from './mcpClient.ts';
import { writeFeatureWorkflowArtifacts } from './featureWorkflowBridge.ts';

function buildRequestId(): string {
  return `req-${new Date().toISOString().replace(/[:.]/g, '-')}`;
}

function getRepoRoot(): string {
  const root = process.env.BBG_REPO_ROOT;
  if (!root) {
    throw new Error('BBG_REPO_ROOT não definido. Configure no .env.workspace.');
  }
  return path.resolve(root);
}

function getPlatformRoot(): string {
  if (process.env.KD_AI_PLATFORM_ROOT) return path.resolve(process.env.KD_AI_PLATFORM_ROOT);
  return path.resolve(process.cwd(), '..');
}

function getOrchestratorOutputDir(): string {
  const dir = path.resolve(process.cwd(), 'output');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

async function runMcpPhase(input: {
  goal: string;
  featureModel: ReturnType<typeof featureModelBuilder.buildFeatureModel>;
}): Promise<{
  frontInspection: unknown;
  backendInspection: unknown;
  frontExamples: unknown;
  backendExamples: unknown;
  frontPatchPlan: unknown;
  backendPatchPlan: unknown;
}> {
  const repoRoot = getRepoRoot();
  const { primaryService, bffs, needsRoutes } = input.featureModel;

  console.log('Fase MCP:\n');

  let frontInspection: unknown = null;
  if (needsRoutes) {
    console.log('  [mcp 1/6] inspect_front_web');
    const raw = await callMcpTool({
      serverName: 'repo-inspection',
      toolName: 'inspect_front_web',
      args: { repoRoot, userGoal: input.goal }
    });
    frontInspection = safeToolText(raw);
  } else {
    console.log('  [mcp 1/6] inspect_front_web — skipped (no routes needed)');
  }

  let backendInspection: unknown = null;
  if (primaryService) {
    console.log(`  [mcp 2/6] inspect_backend_service (${primaryService} + ${bffs.length} BFFs)`);
    const raw = await callMcpTool({
      serverName: 'repo-inspection',
      toolName: 'inspect_backend_service',
      args: { repoRoot, primaryService, secondaryServices: bffs }
    });
    backendInspection = safeToolText(raw);
  } else {
    console.log('  [mcp 2/6] inspect_backend_service — skipped (no primary service)');
  }

  let frontExamples: unknown = null;
  if (needsRoutes) {
    console.log('  [mcp 3/6] find_front_examples');
    const raw = await callMcpTool({
      serverName: 'example-finder',
      toolName: 'find_front_examples',
      args: { repoRoot, feature: input.goal }
    });
    frontExamples = safeToolText(raw);
  }

  let backendExamples: unknown = null;
  if (primaryService) {
    console.log('  [mcp 4/6] find_backend_examples');
    const raw = await callMcpTool({
      serverName: 'example-finder',
      toolName: 'find_backend_examples',
      args: { repoRoot, primaryService, bffs, feature: input.goal }
    });
    backendExamples = safeToolText(raw);
  }

  let frontPatchPlan: unknown = null;
  if (needsRoutes) {
    console.log('  [mcp 5/6] build_front_patch_plan');
    const frontData = frontInspection as {
      strategy?: { targetRouteRoot?: string; templateNames?: string[] };
      templates?: Array<{ name: string }>;
    } | null;
    const targetRouteRoot = frontData?.strategy?.targetRouteRoot ?? null;
    const templates =
      frontData?.strategy?.templateNames ??
      frontData?.templates?.map((t) => t.name) ??
      [];
    const raw = await callMcpTool({
      serverName: 'patch-orchestrator',
      toolName: 'build_front_patch_plan',
      args: { targetRouteRoot, templates, feature: input.goal }
    });
    frontPatchPlan = safeToolText(raw);
  }

  let backendPatchPlan: unknown = null;
  if (primaryService) {
    console.log('  [mcp 6/6] build_backend_patch_plan');
    const raw = await callMcpTool({
      serverName: 'patch-orchestrator',
      toolName: 'build_backend_patch_plan',
      args: { primaryService, bffs, feature: input.goal }
    });
    backendPatchPlan = safeToolText(raw);
  }

  return {
    frontInspection,
    backendInspection,
    frontExamples,
    backendExamples,
    frontPatchPlan: frontPatchPlan ?? { patchItems: [] },
    backendPatchPlan: backendPatchPlan ?? { patchItems: [] }
  };
}

async function runPlanner(input: {
  goal: string;
  applyToRepo: boolean;
}): Promise<void> {
  const plannerPath = path.resolve(getPlatformRoot(), 'agents', 'planner-agent');
  if (!fs.existsSync(plannerPath)) {
    throw new Error(`planner-agent não encontrado em ${plannerPath}`);
  }

  const safeGoal = input.goal.replace(/"/g, '\\"');
  const applyFlag = input.applyToRepo ? '--apply ' : '';
  const command = `npm run plan -- ${applyFlag}"${safeGoal}"`;

  console.log('\nFase Planner:');
  console.log(`  Executando planner-agent${input.applyToRepo ? ' (com --apply)' : ''}`);

  await new Promise<void>((resolve, reject) => {
    const child = spawn(command, [], {
      cwd: plannerPath,
      stdio: ['inherit', 'pipe', 'inherit'],
      shell: true,
      env: {
        ...process.env,
        KD_AI_PLATFORM_ROOT: getPlatformRoot(),
        ORCHESTRATOR_OUTPUT_DIR: getOrchestratorOutputDir()
      }
    });

    child.stdout?.on('data', () => { /* discard JSON dump */ });

    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`planner-agent exited with code ${code}`));
    });
  });

  const plannerOutput = path.join(plannerPath, 'output', 'latest-plan.json');
  const orchestratorPlanPath = path.join(getOrchestratorOutputDir(), 'workflow-plan.latest.json');
  if (fs.existsSync(plannerOutput)) {
    fs.copyFileSync(plannerOutput, orchestratorPlanPath);
    console.log(`  ✅ workflow-plan.latest.json gerado`);
  } else {
    throw new Error(`planner-agent não produziu output em ${plannerOutput}`);
  }
}

async function runManager(input: {
  goal: string;
  applyToRepo: boolean;
}): Promise<void> {
  const managerPath = path.resolve(getPlatformRoot(), 'agents', 'manager-agent');
  if (!fs.existsSync(managerPath)) {
    throw new Error(`manager-agent não encontrado em ${managerPath}`);
  }

  const safeGoal = input.goal.replace(/"/g, '\\"');
  const applyFlag = input.applyToRepo ? '--apply ' : '';
  const command = `npm run ask -- ${applyFlag}"${safeGoal}"`;

  console.log('\nFase Manager:');
  console.log(`  Executando manager-agent${input.applyToRepo ? ' (com --apply)' : ''}`);

  await new Promise<void>((resolve, reject) => {
    const child = spawn(command, [], {
      cwd: managerPath,
      stdio: 'inherit',
      shell: true,
      env: {
        ...process.env,
        KD_AI_PLATFORM_ROOT: getPlatformRoot(),
        ORCHESTRATOR_OUTPUT_DIR: getOrchestratorOutputDir()
      }
    });

    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`manager-agent exited with code ${code}`));
    });
  });
}

/**
 * Orchestrador principal — ponto de entrada único da plataforma.
 *
 * Fluxo completo:
 *   1. Classifica a feature (feature-model.latest.json)
 *   2. Roda MCPs para inspection + examples + patch plans
 *   3. Invoca planner-agent (gera workflow-plan.latest.json)
 *   4. Invoca manager-agent (executa todo o workflow em paralelo onde possível)
 */
export async function runManagerOrchestrator(input: {
  goal: string;
  applyToRepo: boolean;
}): Promise<void> {
  console.log('\n=== ORCHESTRATOR ===\n');
  console.log(`Goal: ${input.goal}`);
  console.log(`Apply to repo: ${input.applyToRepo}\n`);

  const requestId = buildRequestId();
  const featureModel = featureModelBuilder.buildFeatureModel(input.goal, requestId);

  console.log('Classificação:');
  console.log(`  Feature type:    ${featureModel.featureType}`);
  console.log(`  Domain:          ${featureModel.domain}`);
  console.log(`  Primary service: ${featureModel.primaryService ?? 'none'}`);
  console.log(`  BFFs:            ${featureModel.bffs.join(', ') || 'none'}`);
  console.log(`  Confidence:      ${featureModel.classificationConfidence}`);

  if (featureModel.classificationConfidence === 'low') {
    console.warn(
      '\n⚠️  Classificação com baixa confiança. O feature model gerado é genérico.\n' +
      '   Considere refinar o goal para obter melhor classificação.\n'
    );
  }

  // Fase 1: MCP
  const mcp = await runMcpPhase({ goal: input.goal, featureModel });

  writeFeatureWorkflowArtifacts({
    requestId,
    goal: input.goal,
    featureModel,
    evidenceBundle: {
      requestId,
      collectedAt: new Date().toISOString(),
      goal: input.goal,
      featureType: featureModel.featureType,
      frontInspection: mcp.frontInspection,
      backendInspection: mcp.backendInspection,
      frontExamples: mcp.frontExamples,
      backendExamples: mcp.backendExamples
    },
    frontPatchPlan: mcp.frontPatchPlan,
    backendPatchPlan: mcp.backendPatchPlan
  });

  console.log('\n  ✅ feature-model.latest.json');
  console.log('  ✅ evidence-bundle.latest.json');
  console.log('  ✅ front-patch-plan.latest.json');
  console.log('  ✅ backend-patch-plan.latest.json');

  // Fase 2: Planner
  await runPlanner({ goal: input.goal, applyToRepo: input.applyToRepo });

  // Fase 3: Manager
  await runManager({ goal: input.goal, applyToRepo: input.applyToRepo });

  console.log('\n=== ORCHESTRATOR DONE ===\n');
  console.log('Artefatos finais:');
  console.log(`  orchestrator/output/feature-model.latest.json`);
  console.log(`  orchestrator/output/workflow-plan.latest.json`);
  console.log(`  agents/manager-agent/output/latest-run.json`);
  console.log(`  agents/delivery-pack-agent/output/latest-pack.json`);
  if (input.applyToRepo) {
    console.log(`  agents/repo-apply-agent/output/latest-apply-report.json`);
  }
  console.log('');
}

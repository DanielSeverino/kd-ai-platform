import 'dotenv/config';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { PlannedTask, WorkflowPlan } from '../planner-agent/artifactContracts.ts';

type TaskStatus = 'pending' | 'ready' | 'running' | 'done' | 'skipped' | 'failed';

type TaskState = PlannedTask & {
  status: TaskStatus;
  startedAt: string | null;
  finishedAt: string | null;
  error: string | null;
};

type ManagerResult = {
  requestId: string;
  generatedAt: string;
  goal: string;
  status: 'completed' | 'completed_with_warnings' | 'failed';
  tasks: TaskState[];
};

function getPlatformRoot(): string {
  if (process.env.KD_AI_PLATFORM_ROOT) {
    return path.resolve(process.env.KD_AI_PLATFORM_ROOT);
  }
  // manager-agent está em agents/manager-agent, então platform root é ../../
  return path.resolve(process.cwd(), '../..');
}

function resolveAgentPath(agentName: string): string {
  return path.resolve(getPlatformRoot(), 'agents', agentName);
}

function resolveOrchestratorOutput(filename: string): string {
  return path.resolve(getPlatformRoot(), 'orchestrator', 'output', filename);
}

function readJsonIfExists<T>(filePath: string): T | null {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return null;
  }
}

/**
 * Executa um agente standalone via npm run.
 *
 * Passa ORCHESTRATOR_OUTPUT_DIR e KD_AI_PLATFORM_ROOT no env para que
 * o agente sempre encontre os artefatos corretos, independente do cwd.
 */
async function runAgentCommand(input: {
  agentPath: string;
  script: string;
  goal: string;
  extraEnv?: Record<string, string>;
}): Promise<void> {
  if (!fs.existsSync(input.agentPath)) {
    throw new Error(`Agent path not found: ${input.agentPath}`);
  }

  const safeGoal = input.goal.replace(/"/g, '\\"');
  const command = input.script === 'build-pack' || input.script === 'apply'
    ? `npm run ${input.script}`
    : `npm run ${input.script} -- "${safeGoal}"`;

  const platformRoot = getPlatformRoot();
  const env = {
    ...process.env,
    KD_AI_PLATFORM_ROOT: platformRoot,
    ORCHESTRATOR_OUTPUT_DIR: path.join(platformRoot, 'orchestrator', 'output'),
    ...(input.extraEnv ?? {})
  };

  await new Promise<void>((resolve, reject) => {
    const child = spawn(command, [], {
      cwd: input.agentPath,
      stdio: 'inherit',
      shell: true,
      env
    });

    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Agent at ${input.agentPath} exited with code ${code}`));
    });
  });
}

/**
 * Determina em runtime se o design-layout-agent deve ser executado.
 *
 * Critério:
 *   - featureModel.needsDesignHandoff === true, E
 *   - featureModel.needsRoutes === true (senão não há layout a gerar), E
 *   - inspeção front não encontrou componentes relacionados ao feature
 *     OU warnings incluem "No existing components related to feature"
 */
function shouldRunDesignLayout(): boolean {
  const featureModel = readJsonIfExists<{
    needsDesignHandoff?: boolean;
    needsRoutes?: boolean;
  }>(resolveOrchestratorOutput('feature-model.latest.json'));

  if (!featureModel?.needsDesignHandoff || !featureModel?.needsRoutes) {
    return false;
  }

  // Procura a inspeção do front nos outputs do front-web-inspection-agent
  const frontInspPath = path.resolve(
    getPlatformRoot(),
    'agents',
    'front-web-inspection-agent',
    'output',
    'latest-inspection.json'
  );
  const frontInsp = readJsonIfExists<{
    findings?: { featureComponents?: unknown[] };
    strategy?: { warnings?: string[] };
  }>(frontInspPath);

  if (!frontInsp) return true; // se não temos inspeção, melhor rodar design

  const hasFeatureComponents = (frontInsp.findings?.featureComponents?.length ?? 0) > 0;
  const hasMissingComponentsWarning = (frontInsp.strategy?.warnings ?? [])
    .some((w) => w.toLowerCase().includes('no existing components'));

  return !hasFeatureComponents || hasMissingComponentsWarning;
}

/**
 * Despacha uma task para o agente apropriado.
 */
async function dispatchTask(task: PlannedTask, goal: string): Promise<void> {
  switch (task.agent) {
    case 'architect-agent':
      await runAgentCommand({
        agentPath: resolveAgentPath('architect-agent'),
        script: 'ask',
        goal
      });
      return;

    case 'front-web-inspection-agent':
      await runAgentCommand({
        agentPath: resolveAgentPath('front-web-inspection-agent'),
        script: 'inspect',
        goal
      });
      return;

    case 'backend-inspection-agent':
      await runAgentCommand({
        agentPath: resolveAgentPath('backend-inspection-agent'),
        script: 'inspect',
        goal
      });
      return;

    case 'example-finder':
    case 'patch-orchestrator':
      // Executados via MCP client diretamente pelo orchestrator.
      // O orchestrator já roda isso na fase 1 e escreve em orchestrator/output/.
      // Aqui apenas confirmamos que os artefatos existem.
      await verifyMcpArtifactsExist(task);
      return;

    case 'design-layout-agent':
      await runAgentCommand({
        agentPath: resolveAgentPath('design-layout-agent'),
        script: 'ask',
        goal
      });
      return;

    case 'backend-agent':
      await runAgentCommand({
        agentPath: resolveAgentPath('backend-agent'),
        script: 'ask',
        goal
      });
      return;

    case 'front-web-agent':
      await runAgentCommand({
        agentPath: resolveAgentPath('front-web-agent'),
        script: 'ask',
        goal
      });
      return;

    case 'delivery-pack-agent':
      await runAgentCommand({
        agentPath: resolveAgentPath('delivery-pack-agent'),
        script: 'build-pack',
        goal
      });
      return;

    case 'repo-apply-agent':
      await runAgentCommand({
        agentPath: resolveAgentPath('repo-apply-agent'),
        script: 'apply',
        goal
      });
      return;

    default:
      throw new Error(`Unknown agent: ${task.agent}`);
  }
}

async function verifyMcpArtifactsExist(task: PlannedTask): Promise<void> {
  const artifactMap: Record<string, string> = {
    frontend_examples: 'evidence-bundle.latest.json',
    backend_examples: 'evidence-bundle.latest.json',
    frontend_patch_plan: 'front-patch-plan.latest.json',
    backend_patch_plan: 'backend-patch-plan.latest.json'
  };

  const expected = artifactMap[task.type];
  if (!expected) return;

  const filePath = resolveOrchestratorOutput(expected);
  if (!fs.existsSync(filePath)) {
    throw new Error(
      `Expected MCP artifact missing for task ${task.taskId} (${task.type}): ${expected}\n` +
      'The orchestrator phase 1 should have produced this file.'
    );
  }
}

/**
 * Determina se uma task pode rodar agora (todas dependências done).
 */
function canRun(task: TaskState, all: TaskState[]): boolean {
  if (task.status !== 'ready' && task.status !== 'pending') return false;
  return task.dependsOn.every((depId) => {
    const dep = all.find((t) => t.taskId === depId);
    return dep?.status === 'done' || dep?.status === 'skipped';
  });
}

/**
 * Executor principal. Roda tasks em paralelo quando possível, respeitando dependências.
 */
async function executeWorkflow(plan: WorkflowPlan, goal: string): Promise<ManagerResult> {
  const tasks: TaskState[] = plan.tasks.map((t) => ({
    ...t,
    status: 'ready',
    startedAt: null,
    finishedAt: null,
    error: null
  }));

  const totalTasks = tasks.length;
  let completedCount = 0;

  while (true) {
    const runnable = tasks.filter((t) => canRun(t, tasks));

    if (runnable.length === 0) {
      const anyPending = tasks.some((t) => ['ready', 'pending', 'running'].includes(t.status));
      if (!anyPending) break;
      // Nenhuma task executável mas ainda há pendentes — deadlock de dependência
      break;
    }

    // Separa as paralelizáveis das sequenciais
    const parallel = runnable.filter((t) => t.parallelizable);
    const sequential = runnable.filter((t) => !t.parallelizable);

    // Executa paralelizáveis em paralelo
    if (parallel.length > 0) {
      console.log(`\n▶ Executando ${parallel.length} task(s) em paralelo: ${parallel.map((t) => t.taskId).join(', ')}\n`);
      await Promise.all(parallel.map((t) => runSingleTask(t, goal)));
    }

    // Executa sequenciais uma a uma
    for (const task of sequential) {
      console.log(`\n▶ Executando task ${task.taskId}: ${task.title}\n`);
      await runSingleTask(task, goal);
    }

    const newCompleted = tasks.filter((t) => ['done', 'skipped', 'failed'].includes(t.status)).length;
    if (newCompleted === completedCount) break; // nada progrediu
    completedCount = newCompleted;
  }

  const hasFailed = tasks.some((t) => t.status === 'failed');
  const hasSkipped = tasks.some((t) => t.status === 'skipped');

  return {
    requestId: plan.requestId,
    generatedAt: new Date().toISOString(),
    goal: plan.goal,
    status: hasFailed ? 'failed' : hasSkipped ? 'completed_with_warnings' : 'completed',
    tasks
  };
}

async function runSingleTask(task: TaskState, goal: string): Promise<void> {
  task.status = 'running';
  task.startedAt = new Date().toISOString();

  try {
    // Design-layout tem runtime check: só roda se shouldRunDesignLayout() === true
    if (task.agent === 'design-layout-agent' && !shouldRunDesignLayout()) {
      console.log(`  ⏭️  Skipping ${task.taskId}: design-layout não necessário (feature tem componentes existentes)`);
      task.status = 'skipped';
      task.finishedAt = new Date().toISOString();
      return;
    }

    await dispatchTask(task, goal);

    task.status = 'done';
    task.finishedAt = new Date().toISOString();
    console.log(`  ✅ ${task.taskId} done`);
  } catch (error) {
    task.status = 'failed';
    task.error = error instanceof Error ? error.message : String(error);
    task.finishedAt = new Date().toISOString();
    console.error(`  ❌ ${task.taskId} failed: ${task.error}`);
  }
}

export async function runManagerAgent(input: {
  goal: string;
  applyToRepo?: boolean;
}): Promise<ManagerResult> {
  console.log('\n=== MANAGER AGENT ===\n');
  console.log(`Goal: ${input.goal}\n`);

  // Carrega o plano gerado pelo planner (já foi executado pelo orchestrator antes do manager)
  const planPath = resolveOrchestratorOutput('workflow-plan.latest.json');
  const plan = readJsonIfExists<WorkflowPlan>(planPath);

  if (!plan) {
    throw new Error(
      `workflow-plan.latest.json não encontrado em ${planPath}.\n` +
      'O orchestrator deve ter gerado este plano antes de invocar o manager.'
    );
  }

  console.log(`Executando ${plan.tasks.length} task(s) do workflow plan\n`);
  plan.tasks.forEach((t) => {
    const deps = t.dependsOn.length > 0 ? ` (depends on: ${t.dependsOn.join(', ')})` : '';
    console.log(`  ${t.taskId} [${t.agent}] ${t.title}${deps}`);
  });

  const result = await executeWorkflow(plan, input.goal);

  // Persiste o resultado do manager
  const managerOutputDir = path.resolve(getPlatformRoot(), 'agents', 'manager-agent', 'output');
  fs.mkdirSync(managerOutputDir, { recursive: true });
  fs.writeFileSync(
    path.join(managerOutputDir, 'latest-run.json'),
    JSON.stringify(result, null, 2),
    'utf8'
  );

  console.log(`\n=== Manager done: status=${result.status} ===\n`);
  console.log(`Summary saved to: ${path.join(managerOutputDir, 'latest-run.json')}\n`);

  return result;
}

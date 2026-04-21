import { spawn } from 'node:child_process';
import { executeMcpTask } from './mcpTaskExecutor.ts';
import type { WorkflowTask, WorkflowState } from './artifactContracts.ts';

async function runCommand(command: string, cwd: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const child = spawn(command, [], {
      cwd,
      stdio: 'inherit',
      shell: true
    });

    child.on('error', reject);

    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(`Command failed: ${command} (exit code ${code})`));
    });
  });
}

function isMcpTask(task: WorkflowTask): boolean {
  const mcpTypes: WorkflowTask['type'][] = [
    'frontend_inspection',
    'backend_inspection',
    'frontend_examples',
    'backend_examples',
    'frontend_patch_plan',
    'backend_patch_plan'
  ];
  return mcpTypes.includes(task.type);
}

/**
 * Executa uma task do workflow.
 *
 * Para tasks MCP: chama os servidores MCP com contexto real (feature model + outputs upstream).
 * Para tasks de agente: chama o agente via CLI passando o goal.
 *
 * O parâmetro `state` é necessário para que tasks downstream possam
 * ler os outputs das tasks upstream (encadeamento real entre agentes).
 */
export async function executeTask(input: {
  task: WorkflowTask;
  goal: string;
  state: WorkflowState;
}): Promise<string> {
  if (isMcpTask(input.task)) {
    // Passa os IDs de tasks já concluídas para que o executor
    // possa ler seus outputs como input
    const completedTaskIds = input.state.tasks
      .filter((t) => t.status === 'done' && t.outputRef)
      .map((t) => t.taskId);

    return executeMcpTask({
      task: input.task,
      goal: input.goal,
      allTaskIds: completedTaskIds
    });
  }

  // Sanitiza o goal para uso em shell — escapa aspas duplas
  const safeGoal = input.goal.replace(/"/g, '\\"');

  switch (input.task.agent) {
    case 'architect-agent':
      await runCommand(`npm run ask -- "${safeGoal}"`, '../agents/architect-agent');
      return '../agents/architect-agent/output/latest-decision.json';

    case 'front-web-inspection-agent':
      await runCommand(`npm run inspect -- "${safeGoal}"`, '../agents/front-web-inspection-agent');
      return '../agents/front-web-inspection-agent/output/latest-inspection.json';

    case 'backend-inspection-agent':
      await runCommand(`npm run inspect -- "${safeGoal}"`, '../agents/backend-inspection-agent');
      return '../agents/backend-inspection-agent/output/latest-inspection.json';

    case 'backend-agent':
      await runCommand(`npm run ask -- "${safeGoal}"`, '../agents/backend-agent');
      return '../agents/backend-agent/output/latest-delivery.json';

    case 'front-web-agent':
      await runCommand(`npm run ask -- "${safeGoal}"`, '../agents/front-web-agent');
      return '../agents/front-web-agent/output/latest-delivery.json';

    case 'delivery-pack-agent':
      await runCommand(`npm run build-pack`, '../agents/delivery-pack-agent');
      return '../agents/delivery-pack-agent/output/latest-pack.json';

    case 'repo-apply-agent':
      await runCommand(`npm run apply`, '../agents/repo-apply-agent');
      return '../agents/repo-apply-agent/output/latest-apply-report.json';

    case 'design-layout-agent':
      // Agente de design requer interação manual — marca como revisão pendente
      return 'manual://design-layout-agent';

    default:
      throw new Error(`Unsupported agent in process adapter: ${input.task.agent}`);
  }
}

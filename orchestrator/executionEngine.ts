import type { WorkflowState, WorkflowTask } from './artifactContracts.ts';
import { executeTask } from './processAdapter.ts';
import { updateWorkflowTimestamp } from './workflowState.ts';

function canRun(task: WorkflowTask, allTasks: WorkflowTask[]): boolean {
  if (task.status !== 'pending' && task.status !== 'ready' && task.status !== 'blocked') {
    return false;
  }

  return task.dependsOn.every((depId) => {
    const dep = allTasks.find((t) => t.taskId === depId);
    return dep?.status === 'done';
  });
}

function isStructuralError(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  return (
    message.includes('no route found') ||
    message.includes('unsupported agent') ||
    message.includes('contract') ||
    message.includes('schema') ||
    message.includes('unknown mcp server')
  );
}

function shouldRetry(error: unknown, retries: number): boolean {
  if (retries >= 2) return false;
  return !isStructuralError(error);
}

/**
 * Motor de execução do workflow.
 *
 * Executa tasks em ordem de dependência.
 * Passa o estado completo para cada task — isso permite que
 * tasks downstream acessem os outputs das tasks upstream (encadeamento real).
 *
 * O loop roda até não haver mais tasks executáveis ou todas estarem concluídas/falhadas.
 */
export async function runExecutionEngine(state: WorkflowState): Promise<WorkflowState> {
  let current = { ...state, status: 'in_progress' as const };

  while (true) {
    let progress = false;

    const runnableTasks = current.tasks.filter((task) => canRun(task, current.tasks));

    if (runnableTasks.length === 0) {
      const hasPendingLike = current.tasks.some((task) =>
        ['pending', 'ready', 'blocked', 'in_progress'].includes(task.status)
      );
      if (!hasPendingLike) break;
      // Nenhuma task executável mas ainda há pendentes = deadlock de dependência
      break;
    }

    for (const task of runnableTasks) {
      if (task.status === 'blocked') {
        task.status = 'ready';
      }

      task.status = 'in_progress';
      task.startedAt = new Date().toISOString();
      current = updateWorkflowTimestamp(current);
      progress = true;

      try {
        // Passa o estado completo para que a task possa ler outputs de tasks anteriores
        const outputRef = await executeTask({
          task,
          goal: current.goal,
          state: current
        });

        task.status = 'done';
        task.finishedAt = new Date().toISOString();
        task.outputRef = outputRef;
        current.outputs[task.taskId] = outputRef;
      } catch (error) {
        task.error = error instanceof Error ? error.message : 'Unknown error';
        task.finishedAt = new Date().toISOString();

        if (shouldRetry(error, task.retries)) {
          task.retries += 1;
          task.status = 'ready';
        } else {
          task.status = 'failed';
          current.errors.push({
            taskId: task.taskId,
            message: task.error,
            at: new Date().toISOString()
          });
        }
      }

      current = updateWorkflowTimestamp(current);
    }

    if (!progress) break;
  }

  const failed = current.tasks.some((task) => task.status === 'failed');
  const warnings = current.tasks.some((task) => task.retries > 0);

  current.status = failed
    ? 'failed'
    : warnings
    ? 'completed_with_warnings'
    : 'completed';

  current = updateWorkflowTimestamp(current);
  return current;
}

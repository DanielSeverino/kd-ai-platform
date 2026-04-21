import fs from 'node:fs';
import path from 'node:path';

type WorkflowTask = {
  taskId: string;
  type: string;
  status: string;
  outputRef: string | null;
};

type WorkflowState = {
  requestId: string;
  goal: string;
  status: string;
  tasks: WorkflowTask[];
  outputs: Record<string, string>;
};

function safeReadJson<T>(filePath: string): T | null {
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
}

export function loadLatestWorkflowState(): {
  workflow: WorkflowState | null;
  path: string | null;
} {
  const filePath = path.resolve(process.cwd(), '../../orchestrator/output/latest-workflow-state.json');
  const workflow = safeReadJson<WorkflowState>(filePath);

  return {
    workflow,
    path: workflow ? filePath : null
  };
}

export function loadWorkflowOutputByTaskType(taskType: string): {
  content: any | null;
  path: string | null;
} {
  const { workflow } = loadLatestWorkflowState();

  if (!workflow) {
    return { content: null, path: null };
  }

  const task = workflow.tasks.find((t) => t.type === taskType && t.outputRef);

  if (!task?.outputRef) {
    return { content: null, path: null };
  }

  const outputPath = path.isAbsolute(task.outputRef)
    ? task.outputRef
    : path.resolve(process.cwd(), task.outputRef);

  const content = safeReadJson<any>(outputPath);

  return {
    content,
    path: content ? outputPath : null
  };
}
import fs from 'node:fs';
import path from 'node:path';
import type { WorkflowState, WorkflowTask } from './artifactContracts.ts';

function ensureOutputDirs() {
  const outputDir = path.resolve(process.cwd(), 'output');
  const historyDir = path.join(outputDir, 'history');
  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(historyDir, { recursive: true });
  return { outputDir, historyDir };
}

export function createWorkflowState(input: {
  requestId: string;
  goal: string;
  tasks: WorkflowTask[];
}): WorkflowState {
  const now = new Date().toISOString();
  return {
    requestId: input.requestId,
    goal: input.goal,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
    tasks: input.tasks,
    outputs: {},
    errors: []
  };
}

export function saveWorkflowState(state: WorkflowState): {
  latestPath: string;
  historyPath: string;
} {
  const { outputDir, historyDir } = ensureOutputDirs();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

  const latestPath = path.join(outputDir, 'latest-workflow-state.json');
  const historyPath = path.join(historyDir, `${timestamp}-workflow-state.json`);

  const content = JSON.stringify(state, null, 2);
  fs.writeFileSync(latestPath, content, 'utf8');
  fs.writeFileSync(historyPath, content, 'utf8');

  return { latestPath, historyPath };
}

export function updateWorkflowTimestamp(state: WorkflowState): WorkflowState {
  return {
    ...state,
    updatedAt: new Date().toISOString()
  };
}

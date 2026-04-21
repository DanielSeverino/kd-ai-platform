export type WorkflowTaskType =
  | 'architecture_review'
  | 'design_alignment'
  | 'frontend_inspection'
  | 'backend_inspection'
  | 'frontend_examples'
  | 'backend_examples'
  | 'frontend_patch_plan'
  | 'backend_patch_plan'
  | 'frontend_implementation'
  | 'backend_implementation'
  | 'delivery_pack'
  | 'repo_apply';

export type WorkflowTaskStatus =
  | 'pending'
  | 'ready'
  | 'in_progress'
  | 'blocked'
  | 'done'
  | 'failed'
  | 'cancelled';

export type WorkflowTask = {
  taskId: string;
  type: WorkflowTaskType;
  title: string;
  agent: string;
  dependsOn: string[];
  parallelizable: boolean;
  doneWhen: string[];
  blockers: string[];
  outputsExpected: string[];
  status: WorkflowTaskStatus;
  retries: number;
  startedAt: string | null;
  finishedAt: string | null;
  error: string | null;
  outputRef: string | null;
};

export type WorkflowState = {
  requestId: string;
  goal: string;
  status: WorkflowTaskStatus | 'completed' | 'completed_with_warnings' | 'in_progress' | 'ready-for-agents';
  createdAt: string;
  updatedAt: string;
  tasks: WorkflowTask[];
  outputs: Record<string, string>;
  errors: Array<{
    taskId: string;
    message: string;
    at: string;
  }>;
};

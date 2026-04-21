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

export type PlannedTask = {
  taskId: string;
  type: WorkflowTaskType;
  title: string;
  agent: string;
  dependsOn: string[];
  parallelizable: boolean;
  doneWhen: string[];
  blockers: string[];
  outputsExpected: string[];
};

export type WorkflowPlan = {
  requestId: string;
  generatedAt: string;
  goal: string;
  tasks: PlannedTask[];
};

import type { WorkflowTaskType } from './artifactContracts.ts';

const ROUTES: Record<WorkflowTaskType, string> = {
  architecture_review: 'architect-agent',
  design_alignment: 'design-layout-agent',
  frontend_implementation: 'front-web-agent',
  backend_implementation: 'backend-agent',
  frontend_inspection: 'repo-inspection',
  backend_inspection: 'repo-inspection',
  frontend_examples: 'example-finder',
  backend_examples: 'example-finder',
  frontend_patch_plan: 'patch-orchestrator',
  backend_patch_plan: 'patch-orchestrator',
  repo_apply: 'repo-apply-agent',
  delivery_pack: 'delivery-pack-agent'
};

export function routeTask(taskType: WorkflowTaskType): string {
  const route = ROUTES[taskType];
  if (!route) {
    throw new Error(`No route found for task type: ${taskType}`);
  }
  return route;
}

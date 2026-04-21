import type { FeatureModel } from '../feature-model/featureContracts.ts';
import { buildBackendPlan } from './backendPlanBuilder.ts';
import { buildRoutePlan } from './routePlanBuilder.ts';
import { buildComponentPlan } from './componentPlanBuilder.ts';

export type PatchPlan = {
  featureType: string;
  primaryService: string | null;
  backendPatchItems: Array<{ targetFile: string; operation: string; reason: string }>;
  frontPatchItems: Array<{ targetFile: string; operation: string; reason?: string }>;
  docsUpdates: Array<{ targetFile: string; reason: string }>;
};

/**
 * Constrói o patch plan completo (backend + front) a partir do feature model
 * e dos dados reais de inspeção do repo.
 *
 * targetRouteRoot e templateNames devem vir da inspeção real (frontInspection).
 */
export function buildFeaturePatchPlan(
  model: FeatureModel,
  options: {
    targetRouteRoot?: string | null;
    templateNames?: string[];
  } = {}
): PatchPlan {
  const { targetRouteRoot = null, templateNames = [] } = options;

  const backend = buildBackendPlan(model);
  const routes = buildRoutePlan(model, targetRouteRoot);
  const components = buildComponentPlan(model, templateNames);

  const backendPatchItems = [
    ...backend.handlerFiles,
    ...backend.bffFiles
  ];

  const frontPatchItems = [
    ...routes.map((r) => ({ targetFile: r.targetFile, operation: r.operation })),
    ...components.map((c) => ({ targetFile: c.sharedTarget, operation: c.operation })),
    ...components.flatMap((c) =>
      c.overrideTargets.map((t) => ({ targetFile: t, operation: 'create-new-file', reason: `Template override` }))
    )
  ];

  const docsUpdates = model.needsDocsUpdate && model.primaryService
    ? [{ targetFile: `docs/services/${model.primaryService}/README.md`, reason: 'Document new endpoint/behavior' }]
    : [];

  return {
    featureType: model.featureType,
    primaryService: model.primaryService,
    backendPatchItems,
    frontPatchItems,
    docsUpdates
  };
}

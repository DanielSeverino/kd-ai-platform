import type { FeatureModel } from '../feature-model/featureContracts.ts';

/**
 * Constrói o plano de rotas com base no feature model e na inspeção real do front-web.
 *
 * targetRouteRoot vem da inspeção real — nunca é hardcoded aqui.
 * Se não vier da inspeção, usa uma convenção segura baseada no featureType.
 */
export function buildRoutePlan(
  model: FeatureModel,
  targetRouteRoot: string | null = null
): Array<{ flow: string; targetFile: string; operation: string }> {
  if (!model.needsRoutes) return [];

  // Prioriza o que foi encontrado na inspeção real
  const routeBase = targetRouteRoot
    ? targetRouteRoot.startsWith('apps/front-web/')
      ? targetRouteRoot
      : `apps/front-web/${targetRouteRoot}`
    : inferRouteBase(model.featureType);

  return model.flows.map((flow) => ({
    flow,
    targetFile: `${routeBase}/${flow.replace(/_/g, '-')}/+page.svelte`,
    operation: 'create-new-file'
  }));
}

function inferRouteBase(featureType: string): string {
  const authTypes = ['auth_flow'];
  const appTypes = ['payment_flow', 'wallet_flow', 'game_experience', 'player_flow', 'reporting_flow'];

  if (authTypes.includes(featureType)) return 'apps/front-web/src/routes/(auth)';
  if (appTypes.includes(featureType)) return 'apps/front-web/src/routes/(app)';
  return 'apps/front-web/src/routes';
}

import type {
  FrontWebInspection,
  RouteMatch,
  ComponentMatch,
  TemplateMatch
} from './artifactContracts.ts';
import { buildFrontRecommendedFiles } from '../../platform-core/inspection/recommendationBuilder.ts';

/**
 * Picks the best route root for the feature, prioritizing existing route groups.
 *
 * A feature-driven approach: looks at the route groups actually found in the repo
 * and picks the most appropriate one based on the feature classification, not
 * based on auth-specific heuristics.
 */
function pickTargetRouteRoot(input: {
  featureType: string;
  routeGroups: RouteMatch[];
  featureRelatedRoutes: RouteMatch[];
}): string | null {
  // Se a feature é de auth, prefere (auth) group
  const isAuth = input.featureType === 'auth_flow';
  const isApp = ['payment_flow', 'wallet_flow', 'game_experience', 'player_flow', 'reporting_flow']
    .includes(input.featureType);

  // Primeiro, tenta achar entre as rotas já relacionadas à feature
  const related = input.featureRelatedRoutes.find((item) => {
    const p = item.path.replace(/\\/g, '/');
    if (isAuth) return p.includes('/routes/(auth)') || p.includes('/routes/auth');
    if (isApp) return p.includes('/routes/(app)') || p.includes('/routes/app');
    return true;
  });

  if (related) return related.path;

  // Senão, tenta achar entre os route groups
  const group = input.routeGroups.find((item) => {
    const p = item.path.replace(/\\/g, '/');
    if (isAuth) return p.includes('(auth)');
    if (isApp) return p.includes('(app)');
    return false;
  });

  return group?.path ?? null;
}

export function buildInspectionStrategy(input: {
  userGoal: string;
  repoRoot: string;
  appRoot: string;
  featureModel: {
    featureType: string;
    domain: string;
    flows: string[];
    entities: string[];
  };
  routeGroups: RouteMatch[];
  featureRelatedRoutes: RouteMatch[];
  sharedComponents: ComponentMatch[];
  featureComponents: ComponentMatch[];
  templates: TemplateMatch[];
}): FrontWebInspection['strategy'] {
  const warnings: string[] = [];

  const targetRouteRoot = pickTargetRouteRoot({
    featureType: input.featureModel.featureType,
    routeGroups: input.routeGroups,
    featureRelatedRoutes: input.featureRelatedRoutes
  });

  const targetTemplateRoot =
    input.templates.length > 0 ? 'apps/front-web/src/lib/core/templates' : null;

  const shouldUseExistingGroup = targetRouteRoot !== null;
  const shouldCreateSharedComponents = true;
  const shouldCreateTemplateOverrides = input.templates.length > 0;
  const shouldAllowNewTemplateBootstrap = true;

  if (!targetRouteRoot) {
    warnings.push(
      `No existing route group was found for feature type ${input.featureModel.featureType}. ` +
      `Generation must be reviewed carefully.`
    );
  }

  if (input.templates.length === 0) {
    warnings.push('No brand templates were found in src/lib/core/templates.');
  }

  if (input.featureComponents.length === 0) {
    warnings.push(
      `No existing components related to feature type ${input.featureModel.featureType} were found. ` +
      `Design-layout-agent may be required.`
    );
  }

  // Recommendations derivadas do feature model — zero auth hardcode
  const recommendedFiles = buildFrontRecommendedFiles({
    featureType: input.featureModel.featureType,
    domain: input.featureModel.domain,
    flows: input.featureModel.flows,
    entities: input.featureModel.entities,
    targetRouteRoot,
    templateNames: input.templates.map((t) => t.name)
  });

  return {
    targetRouteRoot,
    targetTemplateRoot,
    shouldUseExistingAuthGroup: shouldUseExistingGroup, // nome mantido por compat
    shouldCreateSharedAuthComponents: shouldCreateSharedComponents,
    shouldCreateTemplateOverrides,
    shouldAllowNewTemplateBootstrap,
    recommendedFiles,
    warnings
  };
}

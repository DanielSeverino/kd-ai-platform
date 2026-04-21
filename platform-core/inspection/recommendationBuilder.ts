/**
 * Gera os recommendedFiles para inspection strategies a partir do feature model,
 * não de hardcode de auth.
 *
 * Este módulo é usado por AMBOS:
 *   - agents/front-web-inspection-agent/strategyBuilder.ts
 *   - agents/backend-inspection-agent/strategyBuilder.ts
 *   - mcp/servers/repo-inspection (no futuro, quando migrar)
 *
 * A lógica espelha o que o patchPlanBuilder fará depois — mas aqui geramos apenas
 * sugestões, não o patch plan definitivo (isso fica a cargo do patch-orchestrator MCP).
 */

export type FrontRecommendationInput = {
  featureType: string;
  domain: string;
  flows: string[];
  entities: string[];
  targetRouteRoot: string | null;
  templateNames: string[];
};

export type BackendRecommendationInput = {
  featureType: string;
  primaryService: string | null;
  bffs: string[];
  flows: string[];
  apiRoot: string | null;
  applicationRoot: string | null;
  repositoryRoot: string | null;
  contractsRoot: string | null;
  internalRoot: string | null;
  bffStructures: Array<{
    service: string;
    root: string | null;
  }>;
};

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function flowToKebab(flow: string): string {
  return flow.replace(/_/g, '-');
}

/**
 * Gera recommendedFiles para front-web baseado no feature model.
 * Cobre pages, componentes base e overrides de template.
 */
export function buildFrontRecommendedFiles(input: FrontRecommendationInput): string[] {
  const files: string[] = [];

  const routeBase = input.targetRouteRoot
    ? input.targetRouteRoot.startsWith('apps/front-web/')
      ? input.targetRouteRoot
      : `apps/front-web/${input.targetRouteRoot}`
    : `apps/front-web/src/routes`;

  // Páginas a criar — uma por flow do feature model
  for (const flow of input.flows) {
    files.push(`${routeBase}/${flowToKebab(flow)}/+page.svelte`);
  }

  // Componentes compartilhados — um por entity
  for (const entity of input.entities) {
    files.push(`apps/front-web/src/lib/components/${input.domain}/${entity}.svelte`);
  }

  // Template overrides — um por template encontrado
  for (const template of input.templateNames) {
    for (const entity of input.entities) {
      files.push(
        `apps/front-web/src/lib/core/templates/${template}/components/${input.domain}/${entity}.svelte`
      );
    }
  }

  return files;
}

/**
 * Gera recommendedFilesToCreate para backend baseado no feature model.
 * Handlers têm nome derivado dos flows, não hardcode de auth.
 */
export function buildBackendRecommendedFilesToCreate(input: BackendRecommendationInput): string[] {
  const files: string[] = [];

  if (!input.primaryService) return files;

  // Handlers — um por flow
  const handlerRoot = input.apiRoot ?? `services/${input.primaryService}/internal/httpapi`;
  for (const flow of input.flows) {
    files.push(`${handlerRoot}/${slugify(flow)}_handler.go`);
  }

  // Usecases — se houver application layer
  if (input.applicationRoot) {
    for (const flow of input.flows) {
      files.push(`${input.applicationRoot}/${slugify(flow)}_usecase.go`);
    }
  }

  // Contract — consolidado por feature
  if (input.contractsRoot) {
    files.push(`${input.contractsRoot}/${input.featureType}_contracts.go`);
  } else {
    files.push(`packages/contracts/${input.primaryService}/${input.featureType}_contract.go`);
  }

  return files;
}

/**
 * Gera recommendedFilesToUpdate (inserts em routers existentes nos BFFs).
 */
export function buildBackendRecommendedFilesToUpdate(input: BackendRecommendationInput): string[] {
  const updates: string[] = [];

  for (const bff of input.bffStructures) {
    if (!bff.root) {
      updates.push(`${bff.service}:review-routing`);
      continue;
    }
    // api-backoffice usa internal/server/router.go, outros usam internal/httpapi/router.go
    const routerRel = bff.service === 'api-backoffice'
      ? `services/${bff.service}/internal/server/router.go`
      : `services/${bff.service}/internal/httpapi/router.go`;
    updates.push(`${bff.service}:${routerRel}`);
  }

  return updates;
}

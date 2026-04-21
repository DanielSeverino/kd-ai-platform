import type { FeatureModel } from '../feature-model/featureContracts.ts';

/**
 * Constrói os items de patch plan de backend a partir do feature model.
 *
 * Usa os flows reais do feature model para nomear os handlers.
 * Respeita a estrutura real de cada serviço (api-backoffice vs api-wl têm routers diferentes).
 */
export function buildBackendPlan(model: FeatureModel): {
  handlerFiles: Array<{ targetFile: string; operation: string; reason: string }>;
  bffFiles: Array<{ targetFile: string; operation: string; reason: string }>;
} {
  if (!model.primaryService) {
    return { handlerFiles: [], bffFiles: [] };
  }

  const handlerFiles = model.flows.map((flow) => ({
    targetFile: `services/${model.primaryService}/internal/httpapi/${flow}_handler.go`,
    operation: 'create-new-file',
    reason: `Handler for ${flow} flow`
  }));

  const bffFiles = model.bffs.map((bff) => {
    // api-backoffice usa internal/server/router.go, demais usam internal/httpapi/router.go
    const routerPath = bff === 'api-backoffice'
      ? `services/${bff}/internal/server/router.go`
      : `services/${bff}/internal/httpapi/router.go`;
    return {
      targetFile: routerPath,
      operation: 'insert-into-existing-file',
      reason: `Register ${model.domain} routes in ${bff} — insert only, never replace`
    };
  });

  return { handlerFiles, bffFiles };
}

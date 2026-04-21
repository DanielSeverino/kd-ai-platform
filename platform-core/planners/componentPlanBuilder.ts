import type { FeatureModel } from '../feature-model/featureContracts.ts';

export type ComponentPlanItem = {
  key: string;
  sharedTarget: string;
  overrideTargets: string[];
  kind: 'component';
  operation: 'create-new-file';
};

/**
 * Constrói o plano de componentes com base no feature model e nos templates reais
 * encontrados pela inspeção do front-web.
 *
 * templateNames vem da inspeção real — nunca é hardcoded aqui.
 */
export function buildComponentPlan(
  model: FeatureModel,
  templateNames: string[] = []
): ComponentPlanItem[] {
  return model.entities.map((entity) => ({
    key: entity,
    sharedTarget: `apps/front-web/src/lib/components/${model.domain}/${entity}.svelte`,
    overrideTargets: templateNames.map(
      (tpl) => `apps/front-web/src/lib/core/templates/${tpl}/components/${model.domain}/${entity}.svelte`
    ),
    kind: 'component',
    operation: 'create-new-file'
  }));
}

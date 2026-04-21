import { classifyFeature } from '../../platform-core/feature-model/featureClassifier.ts';
import { normalizePrompt } from '../../platform-core/feature-model/featureNormalizer.ts';

export type ManagerIntent = {
  userGoal: string;
  featureType: string;
  confidence: 'high' | 'medium' | 'low';
  needsFrontend: boolean;
  needsBackend: boolean;
  needsTemplates: boolean;
  primaryBackendService: string | null;
  impactedBffs: string[];
  inspectionChecklist: string[];
};

/**
 * Infere a intenção do manager a partir do goal, reutilizando o featureClassifier
 * que já cobre todos os domínios do BBG. Sem duplicação de lógica.
 */
export function inferManagerIntent(userGoal: string): ManagerIntent {
  const classification = classifyFeature(userGoal);
  const text = normalizePrompt(userGoal);

  // Frontend: qualquer feature que tenha rota ou componente UI
  const frontendFeatureTypes = [
    'auth_flow', 'payment_flow', 'wallet_flow', 'game_experience',
    'tenant_config', 'player_flow', 'reporting_flow', 'frontend_feature', 'generic_feature'
  ];
  const needsFrontend = frontendFeatureTypes.includes(classification.featureType) ||
    /tela|front|componente|ui|pagina|screen/.test(text);

  // Backend: qualquer feature com serviço primário
  const needsBackend = classification.primaryService !== null;

  // Templates: quando há contexto de white-label ou o featureType envolve UI white-label
  const needsTemplates =
    classification.featureType === 'tenant_config' ||
    /template|white.?label|override|whitelabel|branding/.test(text);

  const checklist = buildInspectionChecklist({
    needsFrontend,
    needsBackend,
    needsTemplates,
    primaryBackendService: classification.primaryService,
    impactedBffs: classification.bffs
  });

  return {
    userGoal,
    featureType: classification.featureType,
    confidence: classification.confidence,
    needsFrontend,
    needsBackend,
    needsTemplates,
    primaryBackendService: classification.primaryService,
    impactedBffs: classification.bffs,
    inspectionChecklist: checklist
  };
}

function buildInspectionChecklist(input: {
  needsFrontend: boolean;
  needsBackend: boolean;
  needsTemplates: boolean;
  primaryBackendService: string | null;
  impactedBffs: string[];
}): string[] {
  const steps: string[] = [];

  if (input.needsFrontend) {
    steps.push('repo-inspection.inspect_front_web');
    steps.push('example-finder.find_front_examples');
    steps.push('patch-orchestrator.build_front_patch_plan');
  }

  if (input.needsTemplates) {
    steps.push('repo-inspection.list_templates');
    steps.push('example-finder.find_template_override_examples');
  }

  if (input.needsBackend && input.primaryBackendService) {
    steps.push(`repo-inspection.inspect_backend_service(${input.primaryBackendService})`);
    if (input.impactedBffs.length > 0) {
      steps.push(`repo-inspection.inspect_backend_service(bffs: ${input.impactedBffs.join(', ')})`);
    }
    steps.push('example-finder.find_backend_examples');
    steps.push('patch-orchestrator.build_backend_patch_plan');
  }

  return steps;
}

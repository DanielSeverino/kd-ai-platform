import { ArchitectDecision, BackendDelivery, FrontendTargetKind } from './artifactContracts.ts';

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function classifyFrontendTarget(input: {
  architectDecision: ArchitectDecision;
  backendDelivery: BackendDelivery;
}): {
  kind: FrontendTargetKind;
  targetApp: string;
  templateFamily: string;
} {
  const appTarget = input.backendDelivery.frontendHandoff?.appTarget || 'front-web';
  const uiUseCases = input.backendDelivery.frontendHandoff?.uiUseCases || [];
  const mode = input.architectDecision.implementationIntent.frontend.mode;
  const question = normalize(input.architectDecision.question);

  const mentionsTemplate =
    question.includes('template') ||
    question.includes('brand') ||
    question.includes('white label') ||
    question.includes('whitelabel');

  const mentionsNewTemplate =
    question.includes('novo template') ||
    question.includes('criar template') ||
    question.includes('new template');

  if (mentionsNewTemplate) {
    return {
      kind: 'new-brand-template',
      targetApp: appTarget,
      templateFamily: 'sveltekit-brand-template'
    };
  }

  if (mentionsTemplate) {
    return {
      kind: 'brand-template-evolution',
      targetApp: appTarget,
      templateFamily: 'sveltekit-brand-aware-screen'
    };
  }

  if (mode === 'create-screen') {
    return {
      kind: 'new-page',
      targetApp: appTarget,
      templateFamily: 'sveltekit-page'
    };
  }

  if (mode === 'evolve-screen') {
    return {
      kind: 'page-evolution',
      targetApp: appTarget,
      templateFamily: 'sveltekit-existing-page'
    };
  }

  if (uiUseCases.length > 0 && input.backendDelivery.delivery.needsBFFChanges) {
    return {
      kind: 'bff-driven-screen',
      targetApp: appTarget,
      templateFamily: 'sveltekit-bff-screen'
    };
  }

  if (mode === 'create-or-evolve-screen') {
    return {
      kind: 'page-evolution',
      targetApp: appTarget,
      templateFamily: 'sveltekit-page'
    };
  }

  return {
    kind: 'unknown',
    targetApp: appTarget,
    templateFamily: 'sveltekit-generic'
  };
}
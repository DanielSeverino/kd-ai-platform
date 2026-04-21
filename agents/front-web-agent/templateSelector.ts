import { FrontendPatternMatch, FrontendTargetKind } from './artifactContracts.ts';

export function selectFrontendTemplate(input: {
  kind: FrontendTargetKind;
  referenceMatches: FrontendPatternMatch[];
}): {
  selectedTemplate: string;
} {
  if (input.kind === 'new-brand-template') {
    return { selectedTemplate: 'sveltekit-new-brand-template' };
  }

  if (input.kind === 'brand-template-evolution') {
    return { selectedTemplate: 'sveltekit-brand-aware-screen-template' };
  }

  if (input.kind === 'bff-driven-screen') {
    return { selectedTemplate: 'sveltekit-bff-screen-template' };
  }

  if (input.kind === 'new-page') {
    return { selectedTemplate: 'sveltekit-new-page-template' };
  }

  if (input.kind === 'page-evolution') {
    return { selectedTemplate: 'sveltekit-existing-page-template' };
  }

  if (input.kind === 'component-extension') {
    return { selectedTemplate: 'sveltekit-component-extension-template' };
  }

  return { selectedTemplate: 'sveltekit-generic-template' };
}
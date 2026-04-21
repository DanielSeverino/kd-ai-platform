import { BackendPatternMatch, BackendTargetKind } from './artifactContracts.ts';

export function selectBackendTemplate(input: {
  kind: BackendTargetKind;
  referenceMatches: BackendPatternMatch[];
}): {
  selectedTemplate: string;
} {
  if (input.kind === 'bff-extension') {
    return { selectedTemplate: 'go-bff-extension-template' };
  }

  if (input.kind === 'new-service') {
    return { selectedTemplate: 'go-new-service-template' };
  }

  if (input.kind === 'module-extension') {
    return { selectedTemplate: 'go-module-extension-template' };
  }

  if (input.kind === 'service-evolution') {
    const hasServiceReference = input.referenceMatches.some(
      (item) => item.referenceType === 'service'
    );

    if (hasServiceReference) {
      return { selectedTemplate: 'go-existing-service-evolution-template' };
    }

    return { selectedTemplate: 'go-generic-service-template' };
  }

  return { selectedTemplate: 'go-generic-template' };
}
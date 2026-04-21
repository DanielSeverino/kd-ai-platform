export function assembleFeatureDrivenPack(input: {
  workflowState: any;
  backendPatchPlan: any;
  frontPatchPlan: any;
  backendDelivery: any;
  frontDelivery: any;
}) {
  return {
    requestId: input.workflowState?.requestId ?? 'unknown-request',
    generatedAt: new Date().toISOString(),
    summary: {
      primaryTarget:
        input.backendDelivery?.primaryTarget ??
        input.backendPatchPlan?.primaryTarget ??
        'unknown-target',
      backendIncluded: Boolean(input.backendDelivery),
      frontendIncluded: Boolean(input.frontDelivery)
    },
    backendPatchItems: input.backendPatchPlan?.patchItems ?? [],
    frontPatchItems: input.frontPatchPlan?.patchItems ?? [],
    backendArtifacts: input.backendDelivery?.generatedArtifacts ?? [],
    frontArtifacts: input.frontDelivery?.generatedArtifacts ?? []
  };
}

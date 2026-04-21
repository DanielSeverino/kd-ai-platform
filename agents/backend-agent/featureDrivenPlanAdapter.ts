export type BackendExecutionPlan = {
  primaryService: string;
  bffs: string[];
  createFiles: string[];
  insertFiles: string[];
  docsFiles: string[];
  contractFiles: string[];
};

export function buildBackendExecutionPlan(input: {
  featureModel: {
    primaryService?: string | null;
    bffs?: string[];
    featureType?: string;
  };
  backendPatchPlan: {
    patchItems?: Array<{ targetFile: string; operation: string }>;
    docsUpdates?: Array<{ targetFile: string }>;
    contractUpdates?: Array<{ targetFile: string }>;
  };
}): BackendExecutionPlan {
  const primaryService = input.featureModel?.primaryService;

  if (!primaryService) {
    throw new Error(
      `Feature model não tem primaryService definido (featureType: ${input.featureModel?.featureType ?? 'unknown'}).\n` +
      'Verifique se o manager orchestrator classificou a feature corretamente.'
    );
  }

  const bffs = input.featureModel?.bffs ?? [];
  const patchItems = input.backendPatchPlan?.patchItems ?? [];
  const docsUpdates = input.backendPatchPlan?.docsUpdates ?? [];
  const contractUpdates = input.backendPatchPlan?.contractUpdates ?? [];

  return {
    primaryService,
    bffs,
    createFiles: patchItems
      .filter((x) => x.operation === 'create-new-file')
      .map((x) => x.targetFile),
    insertFiles: patchItems
      .filter((x) => x.operation === 'insert-into-existing-file')
      .map((x) => x.targetFile),
    docsFiles: docsUpdates.map((x) => x.targetFile),
    contractFiles: contractUpdates.map((x) => x.targetFile)
  };
}

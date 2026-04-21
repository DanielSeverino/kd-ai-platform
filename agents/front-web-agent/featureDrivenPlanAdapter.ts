export type FrontExecutionPlan = {
  routeFiles: string[];
  componentFiles: string[];
  overrideFiles: string[];
  contractFiles: string[];
};

export function buildFrontExecutionPlan(input: {
  featureModel: {
    featureType?: string;
    needsContracts?: boolean;
  };
  frontPatchPlan: {
    patchItems?: Array<{ targetFile: string; operation: string }>;
  };
  designHandoff: unknown;
}): FrontExecutionPlan {
  const patchItems = input.frontPatchPlan?.patchItems ?? [];

  // Separa por tipo de arquivo baseado no path real do patch plan
  const routeFiles = patchItems
    .filter((x) => x.targetFile.replace(/\\/g, '/').includes('/routes/'))
    .map((x) => x.targetFile);

  const componentFiles = patchItems
    .filter((x) => {
      const p = x.targetFile.replace(/\\/g, '/');
      return p.includes('/components/') && !p.includes('/templates/');
    })
    .map((x) => x.targetFile);

  const overrideFiles = patchItems
    .filter((x) => x.targetFile.replace(/\\/g, '/').includes('/templates/'))
    .map((x) => x.targetFile);

  // Contratos de tipo só se o feature model indica necessidade
  const contractFiles = input.featureModel?.needsContracts
    ? [`apps/front-web/src/lib/contracts/${input.featureModel.featureType ?? 'feature'}-contracts.ts`]
    : [];

  return { routeFiles, componentFiles, overrideFiles, contractFiles };
}

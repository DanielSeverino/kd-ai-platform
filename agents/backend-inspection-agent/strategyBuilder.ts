import type {
  BackendDirMatch,
  BackendFileMatch,
  BackendInspection
} from './artifactContracts.ts';
import {
  buildBackendRecommendedFilesToCreate,
  buildBackendRecommendedFilesToUpdate
} from '../../platform-core/inspection/recommendationBuilder.ts';

function findFirstDir(structure: BackendDirMatch[], kind: BackendDirMatch['kind']): string | null {
  return structure.find((item) => item.kind === kind)?.path ?? null;
}

function hasKind(structure: BackendDirMatch[], kind: BackendDirMatch['kind']): boolean {
  return structure.some((item) => item.kind === kind);
}

function hasFileKind(files: BackendFileMatch[], kind: BackendFileMatch['kind']): boolean {
  return files.some((item) => item.kind === kind);
}

export function buildBackendInspectionStrategy(input: {
  featureModel: {
    featureType: string;
    primaryService: string | null;
    bffs: string[];
    flows: string[];
  };
  primaryServiceRoot: string | null;
  primaryStructure: BackendDirMatch[];
  primaryFiles: BackendFileMatch[];
  bffStructures: Array<{
    service: string;
    root: string | null;
    structure: BackendDirMatch[];
    files: BackendFileMatch[];
  }>;
}): BackendInspection['strategy'] {
  const warnings: string[] = [];

  const cmdRoot = findFirstDir(input.primaryStructure, 'cmd');
  const internalRoot = findFirstDir(input.primaryStructure, 'internal');
  const apiRoot = findFirstDir(input.primaryStructure, 'api');
  const applicationRoot = findFirstDir(input.primaryStructure, 'application');
  const repositoryRoot = findFirstDir(input.primaryStructure, 'repository');
  const contractsRoot = findFirstDir(input.primaryStructure, 'contracts');

  if (!input.primaryServiceRoot) {
    warnings.push(`Primary service root was not found for ${input.featureModel.primaryService}.`);
  }

  if (!hasKind(input.primaryStructure, 'internal')) {
    warnings.push('No internal/ folder was found in the target service.');
  }

  if (!hasFileKind(input.primaryFiles, 'main-go')) {
    warnings.push('No main.go entrypoint was found in the target service.');
  }

  if (!hasFileKind(input.primaryFiles, 'handler')) {
    warnings.push('No handler/api files were found in the target service.');
  }

  // Recommendations derivadas do feature model — zero auth hardcode
  const recommendedFilesToCreate = buildBackendRecommendedFilesToCreate({
    featureType: input.featureModel.featureType,
    primaryService: input.featureModel.primaryService,
    bffs: input.featureModel.bffs,
    flows: input.featureModel.flows,
    apiRoot,
    applicationRoot,
    repositoryRoot,
    contractsRoot,
    internalRoot,
    bffStructures: input.bffStructures.map((b) => ({ service: b.service, root: b.root }))
  });

  const recommendedFilesToUpdate = buildBackendRecommendedFilesToUpdate({
    featureType: input.featureModel.featureType,
    primaryService: input.featureModel.primaryService,
    bffs: input.featureModel.bffs,
    flows: input.featureModel.flows,
    apiRoot,
    applicationRoot,
    repositoryRoot,
    contractsRoot,
    internalRoot,
    bffStructures: input.bffStructures.map((b) => ({ service: b.service, root: b.root }))
  });

  return {
    serviceRoot: input.primaryServiceRoot,
    cmdRoot,
    internalRoot,
    apiRoot,
    applicationRoot,
    repositoryRoot,
    contractsRoot,
    shouldUseExistingStructure: true,
    shouldCreateNewFilesInsideInternal: internalRoot !== null,
    recommendedFilesToCreate,
    recommendedFilesToUpdate,
    warnings
  };
}

export type BackendDirMatch = {
  path: string;
  kind:
    | 'service-root'
    | 'cmd'
    | 'internal'
    | 'application'
    | 'domain'
    | 'repository'
    | 'infra'
    | 'api'
    | 'contracts'
    | 'config'
    | 'unknown';
  reason: string;
};

export type BackendFileMatch = {
  path: string;
  kind:
    | 'main-go'
    | 'handler'
    | 'service'
    | 'usecase'
    | 'repository'
    | 'dto'
    | 'contract'
    | 'router'
    | 'client'
    | 'config'
    | 'unknown';
  reason: string;
};

export type BackendInspection = {
  requestId: string;
  generatedAt: string;
  agent: 'backend-inspection-agent';
  userGoal: string;
  repoRoot: string;
  featureType: string;
  target: {
    primaryService: string | null;
    secondaryServices: string[];
  };
  findings: {
    primaryServiceRoot: string | null;
    primaryStructure: BackendDirMatch[];
    primaryFiles: BackendFileMatch[];
    bffStructures: Array<{
      service: string;
      root: string | null;
      structure: BackendDirMatch[];
      files: BackendFileMatch[];
    }>;
  };
  strategy: {
    serviceRoot: string | null;
    cmdRoot: string | null;
    internalRoot: string | null;
    apiRoot: string | null;
    applicationRoot: string | null;
    repositoryRoot: string | null;
    contractsRoot: string | null;
    shouldUseExistingStructure: boolean;
    shouldCreateNewFilesInsideInternal: boolean;
    recommendedFilesToCreate: string[];
    recommendedFilesToUpdate: string[];
    warnings: string[];
  };
};

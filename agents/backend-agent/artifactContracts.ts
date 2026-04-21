export type ArchitectDecision = {
  requestId: string;
  generatedAt: string;
  agent: 'architect-agent';
  question: string;
  decision: {
    action:
      | 'evolve-existing-service'
      | 'create-new-service'
      | 'create-new-module'
      | 'extend-bff'
      | 'no-action-recommended'
      | 'insufficient-context';
    target: string;
    summary: string;
  };
  evidence: {
    entitiesDetected: string[];
    repositoryMatches: string[];
    documentMatches: string[];
  };
  architectureImpact: {
    domainsTouched: string[];
    servicesImpacted: string[];
    requiresBackendWork: boolean;
    requiresFrontendWork: boolean;
    requiresBFFWork: boolean;
    suggestedBFFTargets: string[];
    requiresNewService: boolean;
  };
  implementationIntent: {
    backend: {
      mode: 'evolve' | 'create' | 'extend' | 'refactor' | 'none';
      target: string;
    };
    frontend: {
      mode: 'create-or-evolve-screen' | 'create-screen' | 'evolve-screen' | 'none';
      targetApp: string;
    };
  };
  risks: string[];
  openQuestions: string[];
  confidence: {
    score: number;
    level: 'high' | 'medium' | 'low';
  };
};

export type BackendTargetKind =
  | 'service-evolution'
  | 'new-service'
  | 'bff-extension'
  | 'module-extension'
  | 'contracts-update'
  | 'unknown';

export type BackendPatternMatch = {
  referencePath: string;
  referenceType: 'service' | 'bff' | 'package' | 'docs' | 'unknown';
  reason: string;
};

export type BackendInspection = {
  requestId: string;
  generatedAt: string;
  agent: 'backend-inspection-agent';
  userGoal: string;
  repoRoot: string;
  target: {
    primaryService: string | null;
    secondaryServices: string[];
  };
  findings: {
    primaryServiceRoot: string | null;
    primaryStructure: Array<{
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
    }>;
    primaryFiles: Array<{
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
    }>;
    bffStructures: Array<{
      service: string;
      root: string | null;
      structure: Array<{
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
      }>;
      files: Array<{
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
      }>;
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

export type PatchOperation =
  | 'create-new-file'
  | 'replace-file'
  | 'insert-into-existing-file'
  | 'review-first';

export type PatchPlanItem = {
  targetFile: string;
  operation: PatchOperation;
  sourceGeneratedFile: string | null;
  anchorPattern: string | null;
  insertPosition: 'before-anchor' | 'after-anchor' | 'replace-anchor' | 'file-end' | null;
  reason: string;
  confidence: 'high' | 'medium' | 'low';
};

export type BackendPatchPlan = {
  requestId: string;
  generatedAt: string;
  agent: 'backend-agent';
  primaryTarget: string;
  patchItems: PatchPlanItem[];
  docsUpdates: Array<{
    targetFile: string;
    operation: PatchOperation;
    sourceGeneratedFile: string | null;
    reason: string;
  }>;
  contractUpdates: Array<{
    targetFile: string;
    operation: PatchOperation;
    sourceGeneratedFile: string | null;
    reason: string;
  }>;
};

export type BackendDelivery = {
  requestId: string;
  generatedAt: string;
  agent: 'backend-agent';
  inputDecisionRef: string;
  inputInspectionRef: string | null;
  targetClassification: {
    kind: BackendTargetKind;
    target: string;
    templateFamily: string;
  };
  patternSelection: {
    selectedTemplate: string;
    referenceMatches: BackendPatternMatch[];
  };
  delivery: {
    mode: 'evolve' | 'create' | 'extend' | 'refactor';
    primaryTarget: string;
    secondaryTargets: string[];
    needsFrontend: boolean;
    frontendReason: string;
    needsBFFChanges: boolean;
    suggestedBFFTargets: string[];
  };
  implementationPlan: {
    summary: string;
    filesToCreate: string[];
    filesToUpdate: string[];
  };
  artifacts: {
    generatedFiles: Array<{
      path: string;
      type: string;
    }>;
    generatedDocFiles?: Array<{
      path: string;
      type: string;
    }>;
    generatedContractFiles?: Array<{
      path: string;
      type: string;
    }>;
  };
  apiSurface: {
    newEndpoints: string[];
    bffEndpoints: string[];
  };
  frontendHandoff: {
    required: boolean;
    appTarget: string;
    uiUseCases: string[];
    dataContracts: string[];
    bffDependencies: string[];
  };
  confidence: {
    score: number;
    level: 'high' | 'medium' | 'low';
  };
};
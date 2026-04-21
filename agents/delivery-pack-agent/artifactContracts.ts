export type ManagerRun = {
  requestId: string;
  generatedAt: string;
  agent: 'manager-agent';
  userGoal: string;
  routing: {
    architectAgent: boolean;
    backendAgent: boolean;
    frontWebAgent: boolean;
  };
  inputs: {
    institutionalContextPath: string;
    projectManifestPath: string;
    documentCatalogPath: string;
  };
  outputs: {
    architectAnswer: string | null;
    architectContext: string | null;
    architectDecision: string | null;
    backendAnswer: string | null;
    backendContext: string | null;
    backendDelivery: string | null;
    frontendAnswer: string | null;
    frontendContext: string | null;
    frontendDelivery: string | null;
  };
  status:
    | 'pending'
    | 'running'
    | 'completed'
    | 'completed-with-warnings'
    | 'failed'
    | 'blocked';
  finalSummary: {
    architecturalDecision: string;
    backendGenerated: boolean;
    frontendGenerated: boolean;
    keyTargets: string[];
    warnings: string[];
  };
};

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
  confidence: {
    score: number;
    level: 'high' | 'medium' | 'low';
  };
};

export type BackendDelivery = {
  requestId: string;
  generatedAt: string;
  agent: 'backend-agent';
  inputDecisionRef: string;
  targetClassification: {
    kind:
      | 'service-evolution'
      | 'new-service'
      | 'bff-extension'
      | 'module-extension'
      | 'contracts-update'
      | 'unknown';
    target: string;
    templateFamily: string;
  };
  patternSelection: {
    selectedTemplate: string;
    referenceMatches: Array<{
      referencePath: string;
      referenceType: 'service' | 'bff' | 'package' | 'docs' | 'unknown';
      reason: string;
    }>;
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

export type FrontendDelivery = {
  requestId: string;
  generatedAt: string;
  agent: 'front-web-agent';
  inputDecisionRef: string;
  inputBackendRef: string;
  targetClassification: {
    kind:
      | 'new-page'
      | 'page-evolution'
      | 'component-extension'
      | 'bff-driven-screen'
      | 'brand-template-evolution'
      | 'new-brand-template'
      | 'unknown';
    targetApp: string;
    templateFamily: string;
  };
  patternSelection: {
    selectedTemplate: string;
    referenceMatches: Array<{
      referencePath: string;
      referenceType: 'app' | 'route' | 'component' | 'docs' | 'unknown';
      reason: string;
    }>;
  };
  brandStrategy: {
    templateScope: 'single-template' | 'multi-template' | 'shared-component' | 'new-template-bootstrap';
    targetBrands: string[];
    componentStrategy: 'shared-with-brand-overrides' | 'brand-specific' | 'new-template-base';
    canCreateNewTemplate: boolean;
  };
  delivery: {
    mode: 'evolve' | 'create' | 'extend' | 'refactor';
    targetApp: string;
    requiresApiIntegration: boolean;
    apiSource: string;
  };
  uiPlan: {
    pageType: string;
    userFlows: string[];
    components: string[];
  };
  implementationPlan: {
    filesToCreate: string[];
    filesToUpdate: string[];
  };
  artifacts: {
    generatedFiles: Array<{
      path: string;
      type: string;
    }>;
  };
  dataContractsUsed: string[];
  confidence: {
    score: number;
    level: 'high' | 'medium' | 'low';
  };
};

export type RepoPatchItem = {
  sourceAgent: 'backend-agent' | 'front-web-agent' | 'architect-agent';
  sourcePath: string;
  suggestedTargetPath: string;
  action: 'create' | 'update' | 'review-first';
  reason: string;
};

export type DeliveryPack = {
  requestId: string;
  generatedAt: string;
  agent: 'delivery-pack-agent';
  userGoal: string;
  summary: {
    architecturalDecision: string;
    primaryTarget: string;
    backendIncluded: boolean;
    frontendIncluded: boolean;
    keyTargets: string[];
  };
  references: {
    managerRunPath: string;
    architectDecisionPath: string | null;
    backendDeliveryPath: string | null;
    frontendDeliveryPath: string | null;
  };
  repoPatchMap: RepoPatchItem[];
  packageContents: {
    backendFiles: string[];
    frontendFiles: string[];
    docsSuggested: string[];
  };
  confidence: {
    level: 'high' | 'medium' | 'low';
    reasoning: string;
  };
};
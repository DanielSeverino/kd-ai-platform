export type AgentRequest = {
  requestId: string;
  createdAt: string;
  source: string;
  userGoal: string;
  scope: {
    needsArchitecture: boolean;
    needsBackend: boolean;
    needsFrontend: boolean;
  };
  constraints: {
    mustFollowBBGDocs: boolean;
    mustRespectADRs: boolean;
    mustUseExistingServicesWhenPossible: boolean;
  };
  contextRefs: {
    institutionalContextPath: string;
    projectManifestPath: string;
    documentCatalogPath: string;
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
  delivery: {
    mode: 'evolve' | 'create' | 'extend' | 'refactor';
    primaryTarget: string;
    secondaryTargets: string[];
    needsFrontend: boolean;
    frontendReason: string;
    needsBFFChanges: boolean;
    suggestedBFFTargets: string[];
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
  confidence: {
    score: number;
    level: 'high' | 'medium' | 'low';
  };
};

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
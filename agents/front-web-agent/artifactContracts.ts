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

export type FrontendTargetKind =
  | 'new-page'
  | 'page-evolution'
  | 'component-extension'
  | 'bff-driven-screen'
  | 'brand-template-evolution'
  | 'new-brand-template'
  | 'unknown';

export type FrontendPatternMatch = {
  referencePath: string;
  referenceType: 'app' | 'route' | 'component' | 'docs' | 'unknown';
  reason: string;
};

export type FrontWebInspection = {
  requestId: string;
  generatedAt: string;
  agent: 'front-web-inspection-agent';
  userGoal: string;
  repoRoot: string;
  appRoot: string;
  findings: {
    routeGroups: Array<{
      path: string;
      kind: 'route-group' | 'route-page' | 'layout' | 'unknown';
      reason: string;
    }>;
    authRelatedRoutes: Array<{
      path: string;
      kind: 'route-group' | 'route-page' | 'layout' | 'unknown';
      reason: string;
    }>;
    sharedComponents: Array<{
      path: string;
      reason: string;
    }>;
    authComponents: Array<{
      path: string;
      reason: string;
    }>;
    templates: Array<{
      name: string;
      path: string;
      files: string[];
    }>;
  };
  strategy: {
    targetRouteRoot: string | null;
    targetTemplateRoot: string | null;
    shouldUseExistingAuthGroup: boolean;
    shouldCreateSharedAuthComponents: boolean;
    shouldCreateTemplateOverrides: boolean;
    shouldAllowNewTemplateBootstrap: boolean;
    recommendedFiles: string[];
    warnings: string[];
  };
};

export type FrontendDelivery = {
  requestId: string;
  generatedAt: string;
  agent: 'front-web-agent';
  inputDecisionRef: string;
  inputBackendRef: string;
  inputInspectionRef: string | null;
  targetClassification: {
    kind: FrontendTargetKind;
    targetApp: string;
    templateFamily: string;
  };
  patternSelection: {
    selectedTemplate: string;
    referenceMatches: FrontendPatternMatch[];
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
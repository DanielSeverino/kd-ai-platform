export type RouteMatch = {
  path: string;
  kind: 'route-group' | 'route-page' | 'layout' | 'unknown';
  reason: string;
};

export type ComponentMatch = {
  path: string;
  reason: string;
};

export type TemplateMatch = {
  name: string;
  path: string;
  files: string[];
};

export type FrontWebInspection = {
  requestId: string;
  generatedAt: string;
  agent: 'front-web-inspection-agent';
  userGoal: string;
  repoRoot: string;
  appRoot: string;
  featureType: string;
  findings: {
    routeGroups: RouteMatch[];
    featureRelatedRoutes: RouteMatch[];
    sharedComponents: ComponentMatch[];
    featureComponents: ComponentMatch[];
    templates: TemplateMatch[];
  };
  strategy: {
    targetRouteRoot: string | null;
    targetTemplateRoot: string | null;
    shouldUseExistingAuthGroup: boolean; // compat name
    shouldCreateSharedAuthComponents: boolean; // compat name
    shouldCreateTemplateOverrides: boolean;
    shouldAllowNewTemplateBootstrap: boolean;
    recommendedFiles: string[];
    warnings: string[];
  };
};

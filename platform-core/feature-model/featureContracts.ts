export type FeatureType =
  | 'auth_flow'
  | 'payment_flow'
  | 'wallet_flow'
  | 'game_experience'
  | 'tenant_config'
  | 'player_flow'
  | 'risk_flow'
  | 'reporting_flow'
  | 'featureflags_flow'
  | 'integration_flow'
  | 'events_flow'
  | 'frontend_feature'
  | 'generic_feature';

export type TemplateStrategy =
  | 'shared-only'
  | 'shared-with-overrides'
  | 'new-template-bootstrap';

export type FeatureClassification = {
  featureType: FeatureType;
  confidence: 'high' | 'medium' | 'low';
  primaryService: string | null;
  bffs: string[];
  reasons: string[];
};

export type FeatureModel = {
  requestId: string;
  featureType: FeatureType;
  domain: string;
  targetApp: string;
  primaryService: string | null;
  bffs: string[];
  entities: string[];
  flows: string[];
  states: string[];
  apiDependencies: string[];
  templateStrategy: TemplateStrategy;
  needsRoutes: boolean;
  needsContracts: boolean;
  needsDocsUpdate: boolean;
  needsDesignHandoff: boolean;
  classificationConfidence: 'high' | 'medium' | 'low';
  classificationReasons: string[];
};

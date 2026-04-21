import { classifyFeature } from './featureClassifier.ts';
import type { FeatureModel, FeatureType, TemplateStrategy } from './featureContracts.ts';

/**
 * Configuração por tipo de feature.
 * Cada entrada define o domínio, entidades, flows, estados e estratégia
 * para aquele tipo de feature no BBG.
 *
 * Adicionar um novo tipo de feature = adicionar uma entrada aqui.
 * Não requer alteração no buildFeatureModel().
 */
const FEATURE_CONFIGS: Record<
  FeatureType,
  {
    domain: string;
    entities: string[];
    flows: string[];
    states: string[];
    templateStrategy: TemplateStrategy;
    needsRoutes: boolean;
    needsContracts: boolean;
    needsDocsUpdate: boolean;
    needsDesignHandoff: boolean;
  }
> = {
  auth_flow: {
    domain: 'authentication',
    entities: ['login_entry', 'two_factor_verification', 'forgot_password_request', 'reset_password_confirmation', 'signup_entry'],
    flows: ['login', 'two_factor', 'forgot_password', 'reset_password', 'signup'],
    states: ['idle', 'loading', 'success', 'error', '2fa_required'],
    templateStrategy: 'shared-with-overrides',
    needsRoutes: true,
    needsContracts: true,
    needsDocsUpdate: true,
    needsDesignHandoff: true
  },
  payment_flow: {
    domain: 'payments',
    entities: ['payment_method_selector', 'deposit_form', 'transaction_status', 'cashout_request'],
    flows: ['deposit', 'withdrawal', 'transaction_history'],
    states: ['idle', 'loading', 'pending', 'success', 'error', 'failed'],
    templateStrategy: 'shared-with-overrides',
    needsRoutes: true,
    needsContracts: true,
    needsDocsUpdate: true,
    needsDesignHandoff: true
  },
  wallet_flow: {
    domain: 'wallet',
    entities: ['balance_display', 'transaction_entry', 'ledger_record'],
    flows: ['check_balance', 'credit', 'debit', 'settlement'],
    states: ['idle', 'loading', 'success', 'error'],
    templateStrategy: 'shared-only',
    needsRoutes: false,
    needsContracts: true,
    needsDocsUpdate: true,
    needsDesignHandoff: false
  },
  game_experience: {
    domain: 'casino',
    entities: ['game_lobby', 'game_session', 'bet_entry', 'round_result', 'game_catalog_item'],
    flows: ['browse_catalog', 'launch_game', 'place_bet', 'receive_result'],
    states: ['idle', 'loading', 'in_game', 'round_active', 'round_settled', 'error'],
    templateStrategy: 'shared-with-overrides',
    needsRoutes: true,
    needsContracts: true,
    needsDocsUpdate: true,
    needsDesignHandoff: true
  },
  tenant_config: {
    domain: 'tenant',
    entities: ['tenant_settings', 'brand_config', 'template_config', 'operator_profile'],
    flows: ['configure_brand', 'update_template', 'publish_config'],
    states: ['idle', 'loading', 'draft', 'published', 'error'],
    templateStrategy: 'new-template-bootstrap',
    needsRoutes: true,
    needsContracts: true,
    needsDocsUpdate: true,
    needsDesignHandoff: true
  },
  player_flow: {
    domain: 'player',
    entities: ['player_profile', 'kyc_document', 'account_settings'],
    flows: ['view_profile', 'update_profile', 'submit_kyc'],
    states: ['idle', 'loading', 'success', 'error', 'pending_review'],
    templateStrategy: 'shared-with-overrides',
    needsRoutes: true,
    needsContracts: true,
    needsDocsUpdate: true,
    needsDesignHandoff: true
  },
  risk_flow: {
    domain: 'risk',
    entities: ['risk_assessment', 'fraud_signal', 'restriction_rule'],
    flows: ['evaluate_player', 'flag_transaction', 'apply_restriction'],
    states: ['idle', 'loading', 'safe', 'flagged', 'blocked', 'error'],
    templateStrategy: 'shared-only',
    needsRoutes: false,
    needsContracts: true,
    needsDocsUpdate: true,
    needsDesignHandoff: false
  },
  reporting_flow: {
    domain: 'reporting',
    entities: ['report_definition', 'dashboard_widget', 'export_job'],
    flows: ['view_dashboard', 'generate_report', 'export_data'],
    states: ['idle', 'loading', 'ready', 'exporting', 'error'],
    templateStrategy: 'shared-only',
    needsRoutes: true,
    needsContracts: false,
    needsDocsUpdate: true,
    needsDesignHandoff: true
  },
  featureflags_flow: {
    domain: 'featureflags',
    entities: ['flag_definition', 'flag_rollout', 'flag_evaluation'],
    flows: ['create_flag', 'toggle_flag', 'evaluate_flag'],
    states: ['idle', 'loading', 'enabled', 'disabled', 'error'],
    templateStrategy: 'shared-only',
    needsRoutes: false,
    needsContracts: true,
    needsDocsUpdate: true,
    needsDesignHandoff: false
  },
  integration_flow: {
    domain: 'integration',
    entities: ['provider_config', 'webhook_endpoint', 'callback_handler'],
    flows: ['configure_provider', 'handle_callback', 'retry_event'],
    states: ['idle', 'loading', 'connected', 'error', 'retrying'],
    templateStrategy: 'shared-only',
    needsRoutes: false,
    needsContracts: true,
    needsDocsUpdate: true,
    needsDesignHandoff: false
  },
  events_flow: {
    domain: 'events',
    entities: ['event_payload', 'collector_endpoint', 'stream_record'],
    flows: ['emit_event', 'consume_event', 'replay_stream'],
    states: ['idle', 'publishing', 'consuming', 'error'],
    templateStrategy: 'shared-only',
    needsRoutes: false,
    needsContracts: true,
    needsDocsUpdate: true,
    needsDesignHandoff: false
  },
  frontend_feature: {
    domain: 'frontend',
    entities: ['page_component', 'shared_component'],
    flows: ['render', 'interact'],
    states: ['idle', 'loading', 'success', 'error'],
    templateStrategy: 'shared-with-overrides',
    needsRoutes: true,
    needsContracts: false,
    needsDocsUpdate: true,
    needsDesignHandoff: true
  },
  generic_feature: {
    domain: 'generic',
    entities: ['feature_shell'],
    flows: ['default_flow'],
    states: ['idle', 'loading', 'success', 'error'],
    templateStrategy: 'shared-with-overrides',
    needsRoutes: true,
    needsContracts: false,
    needsDocsUpdate: true,
    needsDesignHandoff: true
  }
};

export function buildFeatureModel(goal: string, requestId: string): FeatureModel {
  const classification = classifyFeature(goal);
  const config = FEATURE_CONFIGS[classification.featureType as FeatureType];

  return {
    requestId,
    featureType: classification.featureType as FeatureType,
    domain: config.domain,
    targetApp: 'front-web',
    primaryService: classification.primaryService,
    bffs: classification.bffs,
    entities: config.entities,
    flows: config.flows,
    states: config.states,
    apiDependencies: classification.bffs,
    templateStrategy: config.templateStrategy,
    needsRoutes: config.needsRoutes,
    needsContracts: config.needsContracts,
    needsDocsUpdate: config.needsDocsUpdate,
    needsDesignHandoff: config.needsDesignHandoff,
    classificationConfidence: classification.confidence,
    classificationReasons: classification.reasons
  };
}

import { normalizePrompt } from './featureNormalizer.ts';
import type { FeatureClassification } from './featureContracts.ts';

/**
 * Classifica a feature a partir do goal do usuário.
 *
 * Cobre todos os domínios reais do BBG, não apenas auth.
 * Cada domínio mapeia para o serviço principal correto do monorepo.
 */
export function classifyFeature(goal: string): FeatureClassification {
  const t = normalizePrompt(goal);

  // Auth / Identidade
  if (
    /\b(login|logout|2fa|dois fatores|segundo fator|esqueci|reset.senha|forgot.password|cadastro|signup|register|autenticacao|autenticar|senha|password|session|token.refresh)\b/.test(t)
  ) {
    return {
      featureType: 'auth_flow',
      confidence: 'high',
      primaryService: 'auth-service',
      bffs: ['api-wl', 'api-backoffice'],
      reasons: ['auth keywords detected']
    };
  }

  // Pagamentos / Financeiro
  if (
    /\b(deposito|deposit|saque|withdrawal|pix|payment|pagamento|cartao|boleto|transacao|transaction|finance|financeiro|cashout|cashier)\b/.test(t)
  ) {
    return {
      featureType: 'payment_flow',
      confidence: 'high',
      primaryService: 'payments-service',
      bffs: ['api-player'],
      reasons: ['payment keywords detected']
    };
  }

  // Wallet / Ledger
  if (
    /\b(carteira|wallet|saldo|balance|ledger|credito|credit|debito|debit|settlement|liquidacao)\b/.test(t)
  ) {
    return {
      featureType: 'wallet_flow',
      confidence: 'high',
      primaryService: 'wallet-ledger-service',
      bffs: ['api-player'],
      reasons: ['wallet keywords detected']
    };
  }

  // Casino / Jogos
  if (
    /\b(jogo|game|lobby|cassino|casino|slot|crash|mines|rodada|round|bet|aposta|spin|provider|gateway|catalogo|catalog)\b/.test(t)
  ) {
    const isCatalog = /\b(catalogo|catalog|provider|gateway)\b/.test(t);
    const isCrashMines = /\b(crash|mines)\b/.test(t);

    return {
      featureType: 'game_experience',
      confidence: 'high',
      primaryService: isCatalog
        ? 'casino-catalog-service'
        : isCrashMines
        ? 'casino-engine-service'
        : 'casino-gateway-service',
      bffs: ['api-player'],
      reasons: ['game keywords detected']
    };
  }

  // Configuração de tenant / white-label
  if (
    /\b(tenant|marca|brand|whitelabel|white.label|template|theme|layout|configuracao|config|skin|operador|operator)\b/.test(t)
  ) {
    return {
      featureType: 'tenant_config',
      confidence: 'high',
      primaryService: 'tenant-config-service',
      bffs: ['api-wl', 'api-backoffice'],
      reasons: ['tenant/brand keywords detected']
    };
  }

  // Player / Usuário
  if (
    /\b(player|jogador|usuario|user|perfil|profile|kyc|documento|document|conta|account)\b/.test(t)
  ) {
    return {
      featureType: 'player_flow',
      confidence: 'high',
      primaryService: 'player-service',
      bffs: ['api-player'],
      reasons: ['player keywords detected']
    };
  }

  // Risco / Compliance
  if (
    /\b(risco|risk|compliance|fraude|fraud|limite|limit|restricao|restriction|bloqueio|block)\b/.test(t)
  ) {
    return {
      featureType: 'risk_flow',
      confidence: 'high',
      primaryService: 'risk-service',
      bffs: ['api-backoffice'],
      reasons: ['risk/compliance keywords detected']
    };
  }

  // Relatórios / Analytics / Read model
  if (
    /\b(relatorio|report|analytics|dashboard|metricas|metrics|kpi|export|read.model|leitura|query|consulta)\b/.test(t)
  ) {
    return {
      featureType: 'reporting_flow',
      confidence: 'medium',
      primaryService: 'read-model-service',
      bffs: ['api-backoffice'],
      reasons: ['reporting/analytics keywords detected']
    };
  }

  // Feature flags
  if (
    /\b(feature.flag|featureflag|toggle|flag|unleash|rollout)\b/.test(t)
  ) {
    return {
      featureType: 'featureflags_flow',
      confidence: 'high',
      primaryService: 'featureflags-service',
      bffs: ['api-wl', 'api-player'],
      reasons: ['feature flag keywords detected']
    };
  }

  // Integração externa / providers
  if (
    /\b(integracao|integration|webhook|callback|provider|gateway|psp|terceiro|third.party|api.externa|external)\b/.test(t)
  ) {
    return {
      featureType: 'integration_flow',
      confidence: 'medium',
      primaryService: 'integration-gateway-service',
      bffs: ['api-backoffice'],
      reasons: ['integration keywords detected']
    };
  }

  // Eventos / coleta
  if (
    /\b(evento|event|track|tracking|colet|collect|pubsub|kafka|stream|fila|queue)\b/.test(t)
  ) {
    return {
      featureType: 'events_flow',
      confidence: 'medium',
      primaryService: 'event-collector-service',
      bffs: [],
      reasons: ['event collection keywords detected']
    };
  }

  // Frontend genérico
  if (
    /\b(pagina|page|tela|screen|componente|component|ui|interface|layout|svelte|front|web)\b/.test(t)
  ) {
    return {
      featureType: 'frontend_feature',
      confidence: 'medium',
      primaryService: null,
      bffs: ['api-wl'],
      reasons: ['frontend keywords detected, no specific service inferred']
    };
  }

  return {
    featureType: 'generic_feature',
    confidence: 'low',
    primaryService: null,
    bffs: [],
    reasons: ['no specific domain matched — needs manual classification']
  };
}

export type QuestionAnalysis = {
  normalizedQuestion: string;
  detectedEntities: string[];
  intent: 'create' | 'evolve' | 'unknown';
};

type EntityAlias = {
  entity: string;
  aliases: string[];
};

const ENTITY_ALIASES: EntityAlias[] = [
  {
    entity: 'payments-service',
    aliases: [
      'payments-service',
      'payment service',
      'serviço de pagamentos',
      'servico de pagamentos',
      'pagamentos',
      'pagamento',
      'payment',
      'payments'
    ]
  },
  {
    entity: 'wallet-ledger-service',
    aliases: [
      'wallet-ledger-service',
      'wallet ledger',
      'ledger',
      'carteira',
      'saldo',
      'wallet'
    ]
  },
  {
    entity: 'api-wl',
    aliases: ['api-wl', 'wl', 'white label api', 'bff white label', 'bff wl']
  },
  {
    entity: 'api-player',
    aliases: ['api-player', 'player api', 'bff player', 'api do jogador']
  },
  {
    entity: 'api-backoffice',
    aliases: ['api-backoffice', 'backoffice api', 'bff backoffice', 'api do backoffice']
  },
  {
    entity: 'auth-service',
    aliases: [
      'auth-service',
      'auth',
      'autenticação',
      'autenticacao',
      'authentication',
      'login',
      '2fa',
      'two-factor',
      'two factor',
      'forgot password',
      'esqueci a senha',
      'reset password',
      'senha'
    ]
  },
  {
    entity: 'player-service',
    aliases: ['player-service', 'player', 'jogador', 'players']
  },
  {
    entity: 'risk-service',
    aliases: ['risk-service', 'risk', 'risco', 'fraude']
  },
  {
    entity: 'read-model-service',
    aliases: ['read-model-service', 'read model', 'read-model', 'modelo de leitura']
  },
  {
    entity: 'tenant-config-service',
    aliases: ['tenant-config-service', 'tenant', 'configuração de tenant', 'configuracao de tenant']
  },
  {
    entity: 'featureflags-service',
    aliases: ['featureflags-service', 'feature flags', 'featureflag', 'featureflags']
  },
  {
    entity: 'integration-gateway-service',
    aliases: [
      'integration-gateway-service',
      'integration gateway',
      'gateway de integração',
      'gateway de integracao',
      'psp gateway'
    ]
  },
  {
    entity: 'casino-catalog-service',
    aliases: ['casino-catalog-service', 'catalog', 'catálogo', 'catalogo', 'catálogo de jogos']
  },
  {
    entity: 'casino-engine-service',
    aliases: ['casino-engine-service', 'engine', 'motor de cassino', 'casino engine']
  },
  {
    entity: 'casino-experience-service',
    aliases: ['casino-experience-service', 'experience', 'experiência', 'experiencia']
  },
  {
    entity: 'casino-gateway-service',
    aliases: ['casino-gateway-service', 'casino gateway', 'gateway de cassino']
  },
  {
    entity: 'event-collector-service',
    aliases: ['event-collector-service', 'event collector', 'coletor de eventos', 'eventos']
  },
  {
    entity: 'settlement-service',
    aliases: ['settlement-service', 'settlement', 'reconciliação', 'reconciliacao', 'reconciliação financeira']
  }
];

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function analyzeQuestion(question: string): QuestionAnalysis {
  const normalizedQuestion = normalizeText(question);

  const detectedEntities = ENTITY_ALIASES
    .filter((item) =>
      item.aliases.some((alias) => normalizedQuestion.includes(normalizeText(alias)))
    )
    .map((item) => item.entity);

  let intent: QuestionAnalysis['intent'] = 'unknown';

  if (
    normalizedQuestion.includes('novo servico') ||
    normalizedQuestion.includes('novo serviço') ||
    normalizedQuestion.includes('criar servico') ||
    normalizedQuestion.includes('criar serviço') ||
    normalizedQuestion.includes('implementar um novo servico') ||
    normalizedQuestion.includes('implementar um novo serviço') ||
    normalizedQuestion.includes('new service') ||
    normalizedQuestion.includes('create service') ||
    normalizedQuestion.includes('novo template') ||
    normalizedQuestion.includes('criar template')
  ) {
    intent = 'create';
  } else if (
    normalizedQuestion.includes('evoluir') ||
    normalizedQuestion.includes('refatorar') ||
    normalizedQuestion.includes('ajustar') ||
    normalizedQuestion.includes('expandir') ||
    normalizedQuestion.includes('melhorar') ||
    normalizedQuestion.includes('evolve') ||
    normalizedQuestion.includes('refactor')
  ) {
    intent = 'evolve';
  }

  return {
    normalizedQuestion,
    detectedEntities,
    intent
  };
}
type QuestionAnalysis = {
  detectedEntities: string[];
  intent: 'create' | 'evolve' | 'unknown';
};

type ExistenceCheck = {
  entity: string;
  existsInRepository: boolean;
  repositoryMatches: string[];
  existsInDocs: boolean;
  documentMatches: string[];
};

type SelectedContext = {
  selectedArchitecture?: string[];
  selectedServices?: string[];
  selectedPatterns?: string[];
  selectedDecisions?: string[];
  selectedDocuments?: Array<{
    path: string;
    excerpt: string;
  }>;
};

type ArchitectDecision = {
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

function detectAction(
  answer: string,
  existenceChecks: ExistenceCheck[],
  questionAnalysis: QuestionAnalysis
): ArchitectDecision['decision']['action'] {
  const lower = answer.toLowerCase();
  const hasExistingEntity = existenceChecks.some((item) => item.existsInRepository);

  if (lower.includes('insufficient context') || lower.includes('contexto insuficiente')) {
    return 'insufficient-context';
  }

  if (lower.includes('não criar novo serviço') || lower.includes('nao criar novo serviço')) {
    return 'evolve-existing-service';
  }

  if (lower.includes('não criar novo servico') || lower.includes('nao criar novo servico')) {
    return 'evolve-existing-service';
  }

  if (questionAnalysis.intent === 'create' && hasExistingEntity) {
    return 'evolve-existing-service';
  }

  if (lower.includes('evoluir')) {
    return 'evolve-existing-service';
  }

  if (lower.includes('criar novo módulo') || lower.includes('criar novo modulo')) {
    return 'create-new-module';
  }

  if (lower.includes('bff')) {
    return 'extend-bff';
  }

  if (lower.includes('criar novo serviço') || lower.includes('criar novo servico')) {
    return 'create-new-service';
  }

  return 'no-action-recommended';
}

function detectPrimaryTarget(
  questionAnalysis: QuestionAnalysis,
  existenceChecks: ExistenceCheck[]
): string {
  const firstExisting = existenceChecks.find((item) => item.existsInRepository);
  if (firstExisting) return firstExisting.entity;

  if (questionAnalysis.detectedEntities.length > 0) {
    return questionAnalysis.detectedEntities[0];
  }

  return 'unknown-target';
}

function collectRepositoryMatches(existenceChecks: ExistenceCheck[]): string[] {
  return [...new Set(existenceChecks.flatMap((item) => item.repositoryMatches))];
}

function collectDocumentMatches(existenceChecks: ExistenceCheck[]): string[] {
  return [...new Set(existenceChecks.flatMap((item) => item.documentMatches))];
}

function inferSuggestedBFFTargets(
  entities: string[],
  answer: string
): string[] {
  const lower = answer.toLowerCase();
  const targets = new Set<string>();

  if (entities.includes('api-player') || lower.includes('api-player')) {
    targets.add('api-player');
  }

  if (entities.includes('api-backoffice') || lower.includes('api-backoffice')) {
    targets.add('api-backoffice');
  }

  if (entities.includes('api-wl') || lower.includes('api-wl')) {
    targets.add('api-wl');
  }

  return [...targets];
}

function inferDomainsTouched(
  entities: string[],
  answer: string
): string[] {
  const lower = answer.toLowerCase();
  const domains = new Set<string>();

  if (lower.includes('payment') || lower.includes('pagament') || entities.includes('payments-service')) {
    domains.add('payments');
  }

  if (lower.includes('ledger') || entities.includes('wallet-ledger-service')) {
    domains.add('ledger');
  }

  if (lower.includes('bff') || entities.includes('api-player') || entities.includes('api-backoffice') || entities.includes('api-wl')) {
    domains.add('bff');
  }

  if (lower.includes('integration-gateway') || entities.includes('integration-gateway-service')) {
    domains.add('integration');
  }

  return [...domains];
}

export function extractArchitectDecision(input: {
  requestId: string;
  question: string;
  answer: string;
  questionAnalysis: QuestionAnalysis;
  existenceChecks: ExistenceCheck[];
  selectedContext: SelectedContext;
  evaluation: {
    score: number;
    level: 'high' | 'medium' | 'low';
  };
}): ArchitectDecision {
  const {
    requestId,
    question,
    answer,
    questionAnalysis,
    existenceChecks,
    selectedContext,
    evaluation
  } = input;

  const action = detectAction(answer, existenceChecks, questionAnalysis);
  const target = detectPrimaryTarget(questionAnalysis, existenceChecks);
  const repositoryMatches = collectRepositoryMatches(existenceChecks);
  const documentMatches = collectDocumentMatches(existenceChecks);
  const suggestedBFFTargets = inferSuggestedBFFTargets(questionAnalysis.detectedEntities, answer);
  const servicesImpacted = [...new Set([
    ...questionAnalysis.detectedEntities,
    ...suggestedBFFTargets
  ])];
  const domainsTouched = inferDomainsTouched(questionAnalysis.detectedEntities, answer);

  const requiresFrontendWork =
    answer.toLowerCase().includes('frontend') ||
    answer.toLowerCase().includes('tela') ||
    answer.toLowerCase().includes('ui') ||
    suggestedBFFTargets.includes('api-player');

  const risks: string[] = [];
  if (answer.toLowerCase().includes('idempot')) {
    risks.push('Duplicação de mutações se a idempotência for mal implementada');
  }
  if (answer.toLowerCase().includes('ledger')) {
    risks.push('Inconsistência financeira se houver escrita fora do wallet-ledger-service');
  }
  if (answer.toLowerCase().includes('webhook')) {
    risks.push('Replay ou processamento duplicado de webhooks externos');
  }
  if (risks.length === 0) {
    risks.push('Riscos devem ser revisados manualmente pelo time');
  }

  const openQuestions: string[] = [];
  if (suggestedBFFTargets.length === 0) {
    openQuestions.push('Quais BFFs devem ser alterados para suportar este fluxo?');
  }
  if (!requiresFrontendWork) {
    openQuestions.push('Há impacto visível ao usuário ou ao backoffice que exija tela/UX?');
  }

  return {
    requestId,
    generatedAt: new Date().toISOString(),
    agent: 'architect-agent',
    question,
    decision: {
      action,
      target,
      summary: answer.split('\n').slice(0, 12).join('\n').trim()
    },
    evidence: {
      entitiesDetected: questionAnalysis.detectedEntities,
      repositoryMatches,
      documentMatches
    },
    architectureImpact: {
      domainsTouched,
      servicesImpacted,
      requiresBackendWork: true,
      requiresFrontendWork,
      requiresBFFWork: suggestedBFFTargets.length > 0,
      suggestedBFFTargets,
      requiresNewService: action === 'create-new-service'
    },
    implementationIntent: {
      backend: {
        mode:
          action === 'create-new-service'
            ? 'create'
            : action === 'create-new-module'
            ? 'create'
            : action === 'extend-bff'
            ? 'extend'
            : action === 'evolve-existing-service'
            ? 'evolve'
            : 'none',
        target
      },
      frontend: {
        mode: requiresFrontendWork ? 'create-or-evolve-screen' : 'none',
        targetApp: requiresFrontendWork ? 'front-web' : 'none'
      }
    },
    risks,
    openQuestions,
    confidence: {
      score: evaluation.score,
      level: evaluation.level
    }
  };
}
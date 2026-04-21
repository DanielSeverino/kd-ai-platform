type InstitutionalContext = {
  repository: string;
  generatedAt: string;
  principles?: string[];
  architecture?: string[];
  services?: string[];
  patterns?: string[];
  decisions?: string[];
  domains?: {
    core?: string[];
    edge?: string[];
    support?: string[];
  };
  rawDocuments?: Array<{
    path: string;
    content: string;
  }>;
};

type SelectedContext = {
  repository: string;
  generatedAt: string;
  question: string;
  selectedPrinciples: string[];
  selectedArchitecture: string[];
  selectedServices: string[];
  selectedPatterns: string[];
  selectedDecisions: string[];
  selectedDocuments: Array<{
    path: string;
    excerpt: string;
  }>;
};

function uniqueStrings(items: string[]): string[] {
  return [...new Set(items)];
}

function takeExcerpt(content: string, maxChars = 1800): string {
  return content.slice(0, maxChars).trim();
}

function scoreText(text: string, keywords: string[]): number {
  const lower = text.toLowerCase();
  let score = 0;

  for (const keyword of keywords) {
    if (lower.includes(keyword)) {
      score += 1;
    }
  }

  return score;
}

function extractKeywords(question: string): string[] {
  const baseKeywords = [
    'payment',
    'payments',
    'pagamento',
    'pagamentos',
    'ledger',
    'wallet',
    'idempotency',
    'idempotência',
    'bff',
    'api-wl',
    'auth',
    'authentication',
    'autenticação',
    'governance',
    'governança',
    'risk',
    'casino',
    'catalog',
    'catálogo',
    'experience',
    'experiência',
    'event',
    'evento',
    'outbox',
    'inbox',
    'tenant',
    'featureflag',
    'featureflags',
    'read-model',
    'frontend',
    'svelte',
    'mobile',
    'flutter'
  ];

  const questionLower = question.toLowerCase();
  return baseKeywords.filter((keyword) => questionLower.includes(keyword));
}

export function selectRelevantContext(
  fullContext: InstitutionalContext,
  question: string
): SelectedContext {
  const keywords = extractKeywords(question);

  const rawDocuments = fullContext.rawDocuments ?? [];

  const scoredDocuments = rawDocuments
    .map((doc) => {
      const pathScore = scoreText(doc.path, keywords);
      const contentScore = scoreText(doc.content, keywords);
      const totalScore = pathScore * 2 + contentScore;

      return {
        path: doc.path,
        content: doc.content,
        score: totalScore
      };
    })
    .sort((a, b) => b.score - a.score);

  const topDocuments = scoredDocuments
    .filter((doc) => doc.score > 0)
    .slice(0, 8)
    .map((doc) => ({
      path: doc.path,
      excerpt: takeExcerpt(doc.content)
    }));

  const selectedArchitecture = uniqueStrings(
    (fullContext.architecture ?? []).filter((item) => scoreText(item, keywords) > 0)
  );

  const selectedServices = uniqueStrings(
    (fullContext.services ?? []).filter((item) => scoreText(item, keywords) > 0)
  );

  const selectedPatterns = uniqueStrings(
    (fullContext.patterns ?? []).filter((item) => scoreText(item, keywords) > 0)
  );

  const selectedDecisions = uniqueStrings(
    (fullContext.decisions ?? []).filter((item) => scoreText(item, keywords) > 0)
  );

  let selectedPrinciples = uniqueStrings(fullContext.principles ?? []);

  if (selectedPrinciples.length > 12) {
    selectedPrinciples = selectedPrinciples.slice(0, 12);
  }

  if (keywords.length === 0) {
    return {
      repository: fullContext.repository,
      generatedAt: fullContext.generatedAt,
      question,
      selectedPrinciples,
      selectedArchitecture: (fullContext.architecture ?? []).slice(0, 8),
      selectedServices: (fullContext.services ?? []).slice(0, 8),
      selectedPatterns: (fullContext.patterns ?? []).slice(0, 8),
      selectedDecisions: (fullContext.decisions ?? []).slice(0, 8),
      selectedDocuments: rawDocuments.slice(0, 6).map((doc) => ({
        path: doc.path,
        excerpt: takeExcerpt(doc.content)
      }))
    };
  }

  return {
    repository: fullContext.repository,
    generatedAt: fullContext.generatedAt,
    question,
    selectedPrinciples,
    selectedArchitecture,
    selectedServices,
    selectedPatterns,
    selectedDecisions,
    selectedDocuments: topDocuments
  };
}
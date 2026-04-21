type EvaluationInput = {
  question: string;
  answer: string;
  questionAnalysis: any;
  existenceChecks: any[];
  selectedContext: any;
};

type EvaluationResult = {
  score: number;
  level: 'high' | 'medium' | 'low';
  reasoning: string;
  warnings: string[];
};

function clamp(value: number): number {
  return Math.max(0, Math.min(100, value));
}

export function evaluateAnswer(input: EvaluationInput): EvaluationResult {
  let score = 50;
  const warnings: string[] = [];

  // 1. Tem entidades detectadas?
  if (input.questionAnalysis.detectedEntities.length > 0) {
    score += 10;
  } else {
    warnings.push('Nenhuma entidade detectada na pergunta');
    score -= 10;
  }

  // 2. Checagem de existência coerente
  if (input.existenceChecks.length > 0) {
    score += 10;

    const anyMissing = input.existenceChecks.some(
      (c) => !c.existsInRepository
    );

    if (anyMissing) {
      warnings.push('Algumas entidades não existem no repositório');
      score -= 5;
    }
  }

  // 3. Uso de contexto suficiente
  const docCount = input.selectedContext.selectedDocuments?.length || 0;

  if (docCount >= 5) {
    score += 15;
  } else if (docCount >= 2) {
    score += 5;
  } else {
    warnings.push('Poucos documentos utilizados');
    score -= 10;
  }

  // 4. Estrutura da resposta
  if (input.answer.includes('Decisão recomendada')) {
    score += 10;
  } else {
    warnings.push('Resposta sem estrutura arquitetural clara');
    score -= 10;
  }

  // 5. Governança e padrões
  if (
    input.answer.toLowerCase().includes('idempot') ||
    input.answer.toLowerCase().includes('ledger') ||
    input.answer.toLowerCase().includes('govern')
  ) {
    score += 10;
  } else {
    warnings.push('Resposta não menciona governança/idempotência/ledger');
    score -= 10;
  }

  // 6. Penalização se sugerir criar serviço quando já existe
  const suggestsNewService =
    input.answer.toLowerCase().includes('criar novo serviço');

  const existingEntity = input.existenceChecks.some(
    (c) => c.existsInRepository
  );

  if (suggestsNewService && existingEntity) {
    warnings.push('Sugestão de novo serviço quando já existe um equivalente');
    score -= 20;
  }

  score = clamp(score);

  let level: EvaluationResult['level'] = 'medium';

  if (score >= 80) level = 'high';
  else if (score < 60) level = 'low';

  return {
    score,
    level,
    reasoning: `Score baseado em contexto, estrutura, governança e coerência com o repositório`,
    warnings
  };
}
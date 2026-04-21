import fs from 'node:fs';
import path from 'node:path';
import { buildArchitectPrompt } from './architectPrompt.ts';
import { callLLM } from './llm/provider.ts';
import { selectRelevantContext } from './contextSelector.ts';
import { analyzeQuestion } from './questionAnalyzer.ts';
import { checkEntitiesExistence } from './manifestChecker.ts';
import { saveAnswerToFiles } from './saveAnswer.ts';
import { saveContextToFiles } from './saveContext.ts';
import { evaluateAnswer } from './evaluateAnswer.ts';
import { extractArchitectDecision } from './extractDecision.ts';
import { saveDecisionToFiles } from './saveDecision.ts';

function buildRequestId(): string {
  return `req-${new Date().toISOString().replace(/[:.]/g, '-')}`;
}

export async function runArchitectAgent(question: string): Promise<void> {
  const contextPath = path.resolve(
    process.cwd(),
    '../../integrations/github/output/bbg-institutional-context.json'
  );

  if (!fs.existsSync(contextPath)) {
    throw new Error(`Context file not found: ${contextPath}`);
  }

  const requestId = buildRequestId();
  const fullContext = JSON.parse(fs.readFileSync(contextPath, 'utf8'));
  const selectedContext = selectRelevantContext(fullContext, question);
  const questionAnalysis = analyzeQuestion(question);
  const existenceChecks = checkEntitiesExistence(questionAnalysis.detectedEntities);

  const prompt = buildArchitectPrompt({
    selectedContext,
    question,
    questionAnalysis,
    existenceChecks
  });

  console.log('\n--- EXECUTANDO SENIOR ARCHITECT AGENT ---\n');
  console.log(`Request ID: ${requestId}`);
  console.log(`Pergunta: ${question}\n`);
  console.log(`Entidades detectadas: ${questionAnalysis.detectedEntities.join(', ') || 'nenhuma'}`);
  console.log(`Intenção detectada: ${questionAnalysis.intent}`);
  console.log(`Documentos selecionados: ${selectedContext.selectedDocuments.length}`);
  console.log(`Services selecionados: ${selectedContext.selectedServices.length}`);
  console.log(`Patterns selecionados: ${selectedContext.selectedPatterns.length}`);
  console.log(`Decisions selecionadas: ${selectedContext.selectedDecisions.length}\n`);

  if (existenceChecks.length > 0) {
    console.log('Checagem de existência:');
    for (const check of existenceChecks) {
      console.log(`- ${check.entity}: repo=${check.existsInRepository} docs=${check.existsInDocs}`);
    }
    console.log('');
  }

  const response = await callLLM(prompt);

  console.log('\n--- RESPOSTA DO SENIOR ARCHITECT ---\n');
  console.log(response);

  const evaluation = evaluateAnswer({
    question,
    answer: response,
    questionAnalysis,
    existenceChecks,
    selectedContext
  });

  console.log('\n--- AVALIAÇÃO DO AGENTE ---\n');
  console.log(`Score: ${evaluation.score}`);
  console.log(`Level: ${evaluation.level}`);

  if (evaluation.warnings.length > 0) {
    console.log('Warnings:');
    evaluation.warnings.forEach((w) => console.log(`- ${w}`));
  }

  const decision = extractArchitectDecision({
    requestId,
    question,
    answer: response,
    questionAnalysis,
    existenceChecks,
    selectedContext,
    evaluation
  });

  const savedAnswer = saveAnswerToFiles({
    question,
    answer: response,
    metadata: {
      requestId,
      evaluation,
      detectedEntities: questionAnalysis.detectedEntities,
      intent: questionAnalysis.intent,
      selectedDocumentsCount: selectedContext.selectedDocuments.length,
      selectedServicesCount: selectedContext.selectedServices.length,
      selectedPatternsCount: selectedContext.selectedPatterns.length,
      selectedDecisionsCount: selectedContext.selectedDecisions.length,
      existenceChecks
    }
  });

  const savedContext = saveContextToFiles({
    question,
    questionAnalysis,
    existenceChecks,
    selectedContext
  });

  const savedDecision = saveDecisionToFiles(decision);

  console.log('\n--- ARQUIVOS GERADOS ---\n');
  console.log(`Answer latest:   ${savedAnswer.latestPath}`);
  console.log(`Answer history:  ${savedAnswer.historyPath}`);
  console.log(`Context latest:  ${savedContext.latestPath}`);
  console.log(`Context history: ${savedContext.historyPath}`);
  console.log(`Decision latest: ${savedDecision.latestPath}`);
  console.log(`Decision history:${savedDecision.historyPath}`);
}
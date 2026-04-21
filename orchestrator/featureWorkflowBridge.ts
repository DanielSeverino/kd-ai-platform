import fs from 'node:fs';
import path from 'node:path';

function ensureOutputDir(): string {
  const dir = path.resolve(process.cwd(), 'output');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function ensureHistoryDir(): string {
  const dir = path.resolve(process.cwd(), 'output', 'history');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function writeWithHistory(outputDir: string, historyDir: string, filename: string, content: string): void {
  // Arquivo latest (sobrescreve)
  fs.writeFileSync(path.join(outputDir, filename), content, 'utf8');

  // Arquivo histórico com timestamp (auditoria)
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const historyFilename = filename.replace('.latest.', `.${timestamp}.`);
  fs.writeFileSync(path.join(historyDir, historyFilename), content, 'utf8');
}

export type FeatureWorkflowArtifacts = {
  requestId: string;
  goal: string;
  featureModel: unknown;
  evidenceBundle: unknown;
  frontPatchPlan: unknown;
  backendPatchPlan: unknown;
};

/**
 * Persiste todos os artefatos do workflow no diretório output/.
 *
 * Cada artefato é salvo em dois lugares:
 * - output/<nome>.latest.json  → sempre sobrescrito, lido pelos agentes downstream
 * - output/history/<nome>.<timestamp>.json → auditoria, nunca apagado
 */
export function writeFeatureWorkflowArtifacts(input: FeatureWorkflowArtifacts): void {
  const outputDir = ensureOutputDir();
  const historyDir = ensureHistoryDir();

  const artifacts: Array<{ filename: string; data: unknown }> = [
    { filename: 'feature-model.latest.json', data: input.featureModel },
    { filename: 'evidence-bundle.latest.json', data: input.evidenceBundle },
    { filename: 'front-patch-plan.latest.json', data: input.frontPatchPlan },
    { filename: 'backend-patch-plan.latest.json', data: input.backendPatchPlan }
  ];

  for (const { filename, data } of artifacts) {
    writeWithHistory(outputDir, historyDir, filename, JSON.stringify(data, null, 2));
  }
}

import fs from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';

type RenderedFile = {
  relativePath: string;
  content: string;
};

/**
 * Extrai os primeiros N bytes de um arquivo Go real do repo como contexto.
 * Usado para dar ao LLM exemplos reais de padrões do BBG.
 */
function readFileSnippet(filePath: string, maxChars = 1500): string {
  try {
    if (!fs.existsSync(filePath)) return '';
    const content = fs.readFileSync(filePath, 'utf8');
    return content.slice(0, maxChars);
  } catch {
    return '';
  }
}

/**
 * Monta exemplos reais de código a partir do evidence bundle.
 * Os exemplos são limitados para não explodir o contexto do LLM.
 */
function buildExampleContext(evidenceBundle: {
  backendExamples?: { backend?: string[] };
  frontExamples?: { front?: string[] };
}): string {
  const backendFiles = (evidenceBundle.backendExamples as { backend?: string[] })?.backend ?? [];
  const frontFiles = (evidenceBundle.frontExamples as { front?: string[] })?.front ?? [];

  const sections: string[] = [];

  // Pega até 3 arquivos backend como referência
  const backendSamples = backendFiles.slice(0, 3);
  for (const filePath of backendSamples) {
    const snippet = readFileSnippet(filePath);
    if (snippet) {
      sections.push(`// EXEMPLO REAL: ${filePath}\n${snippet}`);
    }
  }

  // Pega até 2 arquivos front como referência
  const frontSamples = frontFiles.slice(0, 2);
  for (const filePath of frontSamples) {
    const snippet = readFileSnippet(filePath);
    if (snippet) {
      sections.push(`// EXEMPLO REAL: ${filePath}\n${snippet}`);
    }
  }

  return sections.join('\n\n---\n\n');
}

/**
 * Chama o LLM para gerar o conteúdo de um arquivo baseado em:
 * - O feature model (o que precisa ser implementado)
 * - O patch plan (onde e como gerar)
 * - A inspeção real do repo (estrutura existente)
 * - Exemplos reais de código do BBG (padrões a seguir)
 */
async function generateFileWithLLM(input: {
  targetFile: string;
  operation: string;
  featureModel: Record<string, unknown>;
  backendInspection: unknown;
  frontInspection: unknown;
  exampleContext: string;
  goal: string;
}): Promise<string> {
  const client = new Anthropic();

  const isGoFile = input.targetFile.endsWith('.go');
  const isSvelteFile = input.targetFile.endsWith('.svelte');
  const isTsFile = input.targetFile.endsWith('.ts');
  const isSnippet = input.targetFile.endsWith('.snippet.txt');

  const languageHint = isGoFile
    ? 'Go (seguindo os padrões do BBG, clean architecture, net/http)'
    : isSvelteFile
    ? 'Svelte 5 (SvelteKit, TypeScript, componente white-label)'
    : isTsFile
    ? 'TypeScript'
    : 'texto puro';

  const inspectionContext = isGoFile
    ? JSON.stringify(input.backendInspection, null, 2).slice(0, 3000)
    : JSON.stringify(input.frontInspection, null, 2).slice(0, 3000);

  const prompt = `Você é um engenheiro sênior do BBG (plataforma de igaming).

Gere o conteúdo completo do arquivo: ${input.targetFile}
Operação: ${input.operation}
Linguagem: ${languageHint}

GOAL DO USUÁRIO:
${input.goal}

FEATURE MODEL:
${JSON.stringify(input.featureModel, null, 2)}

INSPEÇÃO REAL DO REPOSITÓRIO:
${inspectionContext}

EXEMPLOS REAIS DE CÓDIGO DO BBG (use como referência de padrões):
${input.exampleContext || '(nenhum exemplo disponível)'}

REGRAS OBRIGATÓRIAS:
- NUNCA use TODO como placeholder em arquivos marcados como create-new-file
- Siga exatamente os padrões de package, import e estrutura dos exemplos reais
- Para arquivos Go: siga o layout cmd/internal/, use os packages corretos baseado no path
- Para arquivos Svelte: siga o padrão white-label do BBG com suporte a templates
- Para insert-into-existing-file: gere apenas o snippet a ser inserido, com comentário indicando o ponto de inserção
- O código deve ser production-ready, sem placeholders
- Inclua apenas o conteúdo do arquivo, sem markdown, sem explicações

Responda SOMENTE com o conteúdo do arquivo, sem marcações de código.`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }]
  });

  const text = response.content
    .filter((b) => b.type === 'text')
    .map((b) => (b as { type: 'text'; text: string }).text)
    .join('\n');

  return text;
}

export async function renderBackendArtifacts(input: {
  plan: {
    createFiles: string[];
    insertFiles: string[];
  };
  featureModel: Record<string, unknown>;
  evidenceBundle: {
    backendInspection?: unknown;
    frontInspection?: unknown;
    backendExamples?: unknown;
    frontExamples?: unknown;
  };
  goal: string;
}): Promise<RenderedFile[]> {
  const files: RenderedFile[] = [];
  const exampleContext = buildExampleContext(input.evidenceBundle as {
    backendExamples?: { backend?: string[] };
    frontExamples?: { front?: string[] };
  });

  for (const targetFile of input.plan.createFiles) {
    console.log(`  Gerando: ${targetFile}`);
    const content = await generateFileWithLLM({
      targetFile,
      operation: 'create-new-file',
      featureModel: input.featureModel,
      backendInspection: input.evidenceBundle.backendInspection,
      frontInspection: input.evidenceBundle.frontInspection,
      exampleContext,
      goal: input.goal
    });
    files.push({ relativePath: targetFile, content });
  }

  for (const targetFile of input.plan.insertFiles) {
    const snippetTarget = `patches/${targetFile.replace(/\\/g, '/').replace(/\//g, '__')}.snippet.txt`;
    console.log(`  Gerando snippet para: ${targetFile}`);
    const content = await generateFileWithLLM({
      targetFile,
      operation: 'insert-into-existing-file',
      featureModel: input.featureModel,
      backendInspection: input.evidenceBundle.backendInspection,
      frontInspection: input.evidenceBundle.frontInspection,
      exampleContext,
      goal: input.goal
    });
    files.push({ relativePath: snippetTarget, content });
  }

  return files;
}

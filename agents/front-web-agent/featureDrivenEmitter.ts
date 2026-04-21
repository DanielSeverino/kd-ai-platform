import fs from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';

type RenderedFile = {
  relativePath: string;
  content: string;
};

function readFileSnippet(filePath: string, maxChars = 1500): string {
  try {
    if (!fs.existsSync(filePath)) return '';
    return fs.readFileSync(filePath, 'utf8').slice(0, maxChars);
  } catch {
    return '';
  }
}

function buildExampleContext(evidenceBundle: {
  frontExamples?: { front?: string[] };
  backendExamples?: { backend?: string[] };
}): string {
  const frontFiles = (evidenceBundle.frontExamples as { front?: string[] })?.front ?? [];
  const sections: string[] = [];

  for (const filePath of frontFiles.slice(0, 4)) {
    const snippet = readFileSnippet(filePath);
    if (snippet) {
      sections.push(`// EXEMPLO REAL: ${filePath}\n${snippet}`);
    }
  }
  return sections.join('\n\n---\n\n');
}

async function generateSvelteFileWithLLM(input: {
  targetFile: string;
  fileRole: 'route' | 'component' | 'template-override' | 'contract';
  featureModel: Record<string, unknown>;
  frontInspection: unknown;
  designHandoff: unknown;
  exampleContext: string;
  goal: string;
}): Promise<string> {
  const client = new Anthropic();

  const roleDescriptions = {
    route: '+page.svelte SvelteKit route — mínimo, importa o componente principal e passa props',
    component: 'Svelte 5 component — lógica, estado, chamadas de API, estrutura HTML semantica, CSS scoped',
    'template-override': 'Svelte 5 template override — importa base component, sobrescreve apenas estilo/layout para o template branding',
    contract: 'TypeScript types file — tipos de estado, props e respostas de API para esta feature'
  };

  const frontData = input.frontInspection as {
    apiFiles?: string[];
    strategy?: { targetRouteRoot?: string; templateNames?: string[] };
  } | null;

  const apiContext = (frontData?.apiFiles ?? []).slice(0, 2).join(', ') || 'src/lib/api/client.ts';

  const prompt = `Você é um engenheiro frontend sênior do BBG (plataforma de igaming white-label, SvelteKit).

Gere o conteúdo completo do arquivo: ${input.targetFile}
Tipo: ${roleDescriptions[input.fileRole]}

GOAL DO USUÁRIO:
${input.goal}

FEATURE MODEL:
${JSON.stringify(input.featureModel, null, 2)}

INSPEÇÃO REAL DO FRONT-WEB:
${JSON.stringify(input.frontInspection, null, 2).slice(0, 2000)}

DESIGN HANDOFF:
${JSON.stringify(input.designHandoff, null, 2).slice(0, 1000)}

EXEMPLOS REAIS DO REPO (use como referência de padrões):
${input.exampleContext || '(nenhum exemplo disponível)'}

PADRÕES BBG OBRIGATÓRIOS:
- Use $lib/api/client.ts ou arquivos em ${apiContext} para chamadas de API
- Siga o padrão de state management do BBG (stores Svelte ou props reativas)
- CSS: use variáveis CSS do design system (--color-*, --space-*, --radius-*)
- Para template-overrides: importe o base component, não duplique lógica
- Para routes: use +page.svelte limpo, delegue lógica para componentes
- NUNCA use TODO como placeholder
- Código deve ser production-ready

Responda SOMENTE com o conteúdo do arquivo, sem markdown, sem explicações.`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }]
  });

  return response.content
    .filter((b) => b.type === 'text')
    .map((b) => (b as { type: 'text'; text: string }).text)
    .join('\n');
}

function classifyFileRole(targetFile: string): 'route' | 'component' | 'template-override' | 'contract' {
  const p = targetFile.replace(/\\/g, '/');
  if (p.includes('/routes/') && p.endsWith('+page.svelte')) return 'route';
  if (p.includes('/templates/')) return 'template-override';
  if (p.endsWith('.ts') && p.includes('/contracts/')) return 'contract';
  return 'component';
}

export async function renderFrontArtifacts(input: {
  plan: {
    routeFiles: string[];
    componentFiles: string[];
    overrideFiles: string[];
    contractFiles: string[];
  };
  featureModel: Record<string, unknown>;
  evidenceBundle: {
    frontInspection?: unknown;
    frontExamples?: unknown;
  };
  designHandoff: unknown;
  goal: string;
}): Promise<RenderedFile[]> {
  const files: RenderedFile[] = [];
  const exampleContext = buildExampleContext(input.evidenceBundle as {
    frontExamples?: { front?: string[] };
  });

  const allTargets = [
    ...input.plan.routeFiles.map((f) => ({ file: f, role: 'route' as const })),
    ...input.plan.componentFiles.map((f) => ({ file: f, role: 'component' as const })),
    ...input.plan.overrideFiles.map((f) => ({ file: f, role: 'template-override' as const })),
    ...input.plan.contractFiles.map((f) => ({ file: f, role: 'contract' as const }))
  ];

  for (const { file, role } of allTargets) {
    console.log(`  Gerando [${role}]: ${file}`);
    const content = await generateSvelteFileWithLLM({
      targetFile: file,
      fileRole: role,
      featureModel: input.featureModel,
      frontInspection: input.evidenceBundle.frontInspection,
      designHandoff: input.designHandoff,
      exampleContext,
      goal: input.goal
    });
    files.push({ relativePath: file, content });
  }

  return files;
}

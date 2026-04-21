import fs from 'node:fs';
import path from 'node:path';
import { githubConfig } from './config.js';
import { listRepoPath, pathExists, readRepoFile, type RepoEntry } from './githubRepoReader.js';

type DetectedNode = {
  name: string;
  path: string;
  category: 'app' | 'service' | 'package' | 'infra' | 'docs' | 'tool' | 'unknown';
  detectedType: string;
  evidence: string[];
  importantFiles: string[];
};

type SectionSummary = {
  name: string;
  exists: boolean;
  entries: RepoEntry[];
  nodes: DetectedNode[];
};

async function safeList(pathName: string): Promise<RepoEntry[]> {
  try {
    return await listRepoPath(pathName);
  } catch {
    return [];
  }
}

async function safeRead(pathName: string): Promise<string | null> {
  try {
    return await readRepoFile(pathName);
  } catch {
    return null;
  }
}

function takeLines(content: string, maxLines = 30): string {
  return content.split('\n').slice(0, maxLines).join('\n');
}

async function detectNode(section: SectionSummary['name'], entry: RepoEntry): Promise<DetectedNode> {
  const basePath = entry.path;

  const candidates = [
    `${basePath}/package.json`,
    `${basePath}/go.mod`,
    `${basePath}/README.md`,
    `${basePath}/pubspec.yaml`,
    `${basePath}/Dockerfile`,
    `${basePath}/svelte.config.js`,
    `${basePath}/svelte.config.ts`,
    `${basePath}/vite.config.ts`,
    `${basePath}/vite.config.js`,
    `${basePath}/src`,
    `${basePath}/cmd`,
    `${basePath}/internal`,
    `${basePath}/app`,
    `${basePath}/lib`,
    `${basePath}/main.go`
  ];

  const found: string[] = [];
  for (const item of candidates) {
    if (await pathExists(item)) found.push(item);
  }

  const evidence: string[] = [];
  let detectedType = 'unknown';

  const packageJsonPath = `${basePath}/package.json`;
  const goModPath = `${basePath}/go.mod`;
  const pubspecPath = `${basePath}/pubspec.yaml`;

  const packageJson = await safeRead(packageJsonPath);
  const goMod = await safeRead(goModPath);
  const pubspec = await safeRead(pubspecPath);

  if (packageJson) {
    evidence.push('package.json');
    try {
      const pkg = JSON.parse(packageJson) as {
        name?: string;
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      };

      const deps = {
        ...(pkg.dependencies ?? {}),
        ...(pkg.devDependencies ?? {})
      };

      if ('@sveltejs/kit' in deps) {
        detectedType = 'sveltekit-app';
        evidence.push('@sveltejs/kit');
      } else if ('next' in deps) {
        detectedType = 'nextjs-app';
        evidence.push('next');
      } else if ('react' in deps) {
        detectedType = 'react-app';
        evidence.push('react');
      } else {
        detectedType = 'node-package';
      }
    } catch {
      evidence.push('package.json(parse-error)');
    }
  }

  if (goMod) {
    evidence.push('go.mod');

    if (await pathExists(`${basePath}/cmd`) || await pathExists(`${basePath}/internal`)) {
      detectedType = detectedType === 'unknown' ? 'go-service' : `${detectedType}+go`;
    } else {
      detectedType = detectedType === 'unknown' ? 'go-module' : `${detectedType}+go`;
    }
  }

  if (pubspec) {
    evidence.push('pubspec.yaml');
    detectedType = 'flutter-app';
  }

  if (section === 'infra' && detectedType === 'unknown') {
    if (await pathExists(`${basePath}/kustomization.yaml`) || await pathExists(`${basePath}/deployment.yaml`)) {
      detectedType = 'k8s-infra';
      evidence.push('k8s-manifests');
    } else {
      detectedType = 'infra-module';
    }
  }

  if (section === 'docs' && detectedType === 'unknown') {
    detectedType = 'documentation-area';
  }

  if (section === 'tools' && detectedType === 'unknown') {
    detectedType = 'utility-tool';
  }

  return {
    name: entry.name,
    path: entry.path,
    category:
      section === 'apps' ? 'app' :
      section === 'services' ? 'service' :
      section === 'packages' ? 'package' :
      section === 'infra' ? 'infra' :
      section === 'docs' ? 'docs' :
      section === 'tools' ? 'tool' :
      'unknown',
    detectedType,
    evidence,
    importantFiles: found
  };
}

async function scanSection(section: string): Promise<SectionSummary> {
  const exists = await pathExists(section);

  if (!exists) {
    return {
      name: section,
      exists: false,
      entries: [],
      nodes: []
    };
  }

  const entries = await safeList(section);
  const dirs = entries.filter((item) => item.type === 'dir');

  const nodes: DetectedNode[] = [];
  for (const dir of dirs) {
    nodes.push(await detectNode(section as SectionSummary['name'], dir));
  }

  return {
    name: section,
    exists: true,
    entries,
    nodes
  };
}

async function main(): Promise<void> {
  const sections = ['apps', 'services', 'packages', 'infra', 'docs', 'tools'];
  const scannedSections = await Promise.all(sections.map(scanSection));

  const strategicFiles = [
    'README.md',
    'docs/README.md',
    'docs/architecture/README.md',
    'docs/services/README.md',
    'docs/patterns/README.md',
    'docs/decisions/README.md',
    'pnpm-workspace.yaml',
    'go.mod',
    'package.json'
  ];

  const strategicPreviews: Array<{ path: string; preview: string }> = [];
  for (const filePath of strategicFiles) {
    if (!(await pathExists(filePath))) continue;
    const content = await safeRead(filePath);
    if (!content) continue;

    strategicPreviews.push({
      path: filePath,
      preview: takeLines(content, 25)
    });
  }

  const manifest = {
    repository: `${githubConfig.owner}/${githubConfig.repo}`,
    defaultBranch: githubConfig.defaultBranch,
    generatedAt: new Date().toISOString(),
    sections: scannedSections.map((section) => ({
      name: section.name,
      exists: section.exists,
      entries: section.entries.map((entry) => ({
        name: entry.name,
        path: entry.path,
        type: entry.type
      })),
      nodes: section.nodes
    }))
  };

  const reportLines: string[] = [];
  reportLines.push('# BBG Repository Deep Scan');
  reportLines.push('');
  reportLines.push(`- Repository: \`${githubConfig.owner}/${githubConfig.repo}\``);
  reportLines.push(`- Branch referência: \`${githubConfig.defaultBranch}\``);
  reportLines.push(`- Gerado em: \`${new Date().toISOString()}\``);
  reportLines.push('');

  reportLines.push('## Leitura inicial do monorepo');
  reportLines.push('');
  reportLines.push('Este relatório tenta identificar a estrutura principal do BBG, os módulos mais importantes e evidências de stack por pasta.');
  reportLines.push('');

  for (const section of scannedSections) {
    reportLines.push(`## ${section.name}`);
    reportLines.push('');

    if (!section.exists) {
      reportLines.push('_Não encontrado._');
      reportLines.push('');
      continue;
    }

    reportLines.push('### Itens da raiz da seção');
    reportLines.push('');
    for (const entry of section.entries) {
      reportLines.push(`- ${entry.type.padEnd(4)} ${entry.name}`);
    }
    reportLines.push('');

    if (section.nodes.length > 0) {
      reportLines.push('### Módulos detectados');
      reportLines.push('');

      for (const node of section.nodes) {
        reportLines.push(`#### ${node.name}`);
        reportLines.push('');
        reportLines.push(`- Path: \`${node.path}\``);
        reportLines.push(`- Categoria: \`${node.category}\``);
        reportLines.push(`- Tipo detectado: \`${node.detectedType}\``);

        if (node.evidence.length > 0) {
          reportLines.push(`- Evidências: ${node.evidence.map((e) => `\`${e}\``).join(', ')}`);
        }

        if (node.importantFiles.length > 0) {
          reportLines.push(`- Arquivos/caminhos relevantes:`);
          for (const f of node.importantFiles) {
            reportLines.push(`  - \`${f}\``);
          }
        }

        reportLines.push('');
      }
    }
  }

  reportLines.push('## Arquivos estratégicos');
  reportLines.push('');

  for (const file of strategicPreviews) {
    reportLines.push(`### ${file.path}`);
    reportLines.push('');
    reportLines.push('```txt');
    reportLines.push(file.preview);
    reportLines.push('```');
    reportLines.push('');
  }

  const outputDir = path.resolve(process.cwd(), 'output');
  fs.mkdirSync(outputDir, { recursive: true });

  const markdownPath = path.join(outputDir, 'bbg-repository-scan.md');
  const jsonPath = path.join(outputDir, 'bbg-project-manifest.json');

  fs.writeFileSync(markdownPath, reportLines.join('\n'), 'utf8');
  fs.writeFileSync(jsonPath, JSON.stringify(manifest, null, 2), 'utf8');

  console.log('\nDeep scan concluído com sucesso.');
  console.log(`Markdown: ${markdownPath}`);
  console.log(`Manifest JSON: ${jsonPath}`);
}

main().catch((error) => {
  console.error('\nFalha ao executar deep scan do BBG');
  console.error(error);
  process.exit(1);
});
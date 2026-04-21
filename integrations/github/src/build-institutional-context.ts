import fs from 'node:fs';
import path from 'node:path';
import { githubConfig } from './config.js';
import { loadAllDocs } from './context/docLoader.js';
import { buildContext } from './context/contextBuilder.js';

async function main() {
  console.log('Loading BBG docs...');

  const docs = await loadAllDocs();

  console.log(`Loaded ${docs.length} documents`);

  const context = buildContext(docs);

  context.repository = `${githubConfig.owner}/${githubConfig.repo}`;

  const outputDir = path.resolve(process.cwd(), 'output');
  fs.mkdirSync(outputDir, { recursive: true });

  const mdPath = path.join(outputDir, 'bbg-institutional-context.md');
  const jsonPath = path.join(outputDir, 'bbg-institutional-context.json');
  const catalogPath = path.join(outputDir, 'bbg-document-catalog.json');

  // Markdown
  const md = [
    '# BBG Institutional Context',
    '',
    `Repository: ${context.repository}`,
    '',
    '## Principles',
    ...context.principles.slice(0, 50).map(p => `- ${p}`),
    '',
    '## Architecture Docs',
    ...context.architecture.map(a => `- ${a}`),
    '',
    '## Services Docs',
    ...context.services.map(s => `- ${s}`),
    '',
    '## Patterns',
    ...context.patterns.map(p => `- ${p}`),
    '',
    '## Decisions (ADR)',
    ...context.decisions.map(d => `- ${d}`)
  ].join('\n');

  fs.writeFileSync(mdPath, md);
  fs.writeFileSync(jsonPath, JSON.stringify(context, null, 2));
  fs.writeFileSync(catalogPath, JSON.stringify(docs, null, 2));

  console.log('Context built successfully');
  console.log(mdPath);
}

main();
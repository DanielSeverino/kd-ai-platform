import fs from 'node:fs';
import path from 'node:path';
import type { FrontWebInspection } from './artifactContracts.ts';

function safeTimestamp(date: Date): string {
  return date.toISOString().replace(/[:.]/g, '-');
}

export function saveInspection(inspection: FrontWebInspection): {
  latestInspectionPath: string;
  latestSummaryPath: string;
  historyInspectionPath: string;
  historySummaryPath: string;
} {
  const now = new Date();
  const timestamp = safeTimestamp(now);

  const outputDir = path.resolve(process.cwd(), 'output');
  const historyDir = path.join(outputDir, 'history');

  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(historyDir, { recursive: true });

  const latestInspectionPath = path.join(outputDir, 'latest-inspection.json');
  const latestSummaryPath = path.join(outputDir, 'latest-summary.md');
  const historyInspectionPath = path.join(historyDir, `${timestamp}-inspection.json`);
  const historySummaryPath = path.join(historyDir, `${timestamp}-summary.md`);

  const summaryLines: string[] = [
    '# Front-Web Inspection Summary',
    '',
    `- Request ID: \`${inspection.requestId}\``,
    `- Generated at: \`${inspection.generatedAt}\``,
    `- Repo Root: \`${inspection.repoRoot}\``,
    `- App Root: \`${inspection.appRoot}\``,
    '',
    '## Goal',
    '',
    inspection.userGoal,
    '',
    '## Strategy',
    '',
    `- Target Route Root: ${inspection.strategy.targetRouteRoot ?? 'not found'}`,
    `- Target Template Root: ${inspection.strategy.targetTemplateRoot ?? 'not found'}`,
    `- Use Existing Auth Group: \`${inspection.strategy.shouldUseExistingAuthGroup}\``,
    `- Create Shared Auth Components: \`${inspection.strategy.shouldCreateSharedAuthComponents}\``,
    `- Create Template Overrides: \`${inspection.strategy.shouldCreateTemplateOverrides}\``,
    `- Allow New Template Bootstrap: \`${inspection.strategy.shouldAllowNewTemplateBootstrap}\``,
    '',
    '## Templates Found',
    ...inspection.findings.templates.map((template) => `- ${template.name}: ${template.path}`),
    '',
    '## Recommended Files',
    ...inspection.strategy.recommendedFiles.map((file) => `- ${file}`),
    '',
    '## Warnings',
    ...(inspection.strategy.warnings.length > 0
      ? inspection.strategy.warnings.map((warning) => `- ${warning}`)
      : ['- none']),
    ''
  ];

  fs.writeFileSync(latestInspectionPath, JSON.stringify(inspection, null, 2), 'utf8');
  fs.writeFileSync(historyInspectionPath, JSON.stringify(inspection, null, 2), 'utf8');
  fs.writeFileSync(latestSummaryPath, summaryLines.join('\n'), 'utf8');
  fs.writeFileSync(historySummaryPath, summaryLines.join('\n'), 'utf8');

  return {
    latestInspectionPath,
    latestSummaryPath,
    historyInspectionPath,
    historySummaryPath
  };
}
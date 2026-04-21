import fs from 'node:fs';
import path from 'node:path';
import type { BackendInspection } from './artifactContracts.ts';

function safeTimestamp(date: Date): string {
  return date.toISOString().replace(/[:.]/g, '-');
}

export function saveInspection(inspection: BackendInspection): {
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
    '# Backend Inspection Summary',
    '',
    `- Request ID: \`${inspection.requestId}\``,
    `- Generated at: \`${inspection.generatedAt}\``,
    `- Repo Root: \`${inspection.repoRoot}\``,
    '',
    '## Goal',
    '',
    inspection.userGoal,
    '',
    '## Target',
    '',
    `- Primary Service: ${inspection.target.primaryService ?? 'not found'}`,
    `- Secondary Services: ${inspection.target.secondaryServices.join(', ') || 'none'}`,
    '',
    '## Strategy',
    '',
    `- Service Root: ${inspection.strategy.serviceRoot ?? 'not found'}`,
    `- cmd/: ${inspection.strategy.cmdRoot ?? 'not found'}`,
    `- internal/: ${inspection.strategy.internalRoot ?? 'not found'}`,
    `- api/: ${inspection.strategy.apiRoot ?? 'not found'}`,
    `- application/: ${inspection.strategy.applicationRoot ?? 'not found'}`,
    `- repository/: ${inspection.strategy.repositoryRoot ?? 'not found'}`,
    `- contracts/: ${inspection.strategy.contractsRoot ?? 'not found'}`,
    '',
    '## Recommended Files To Create',
    ...inspection.strategy.recommendedFilesToCreate.map((file) => `- ${file}`),
    '',
    '## Recommended Files To Update',
    ...inspection.strategy.recommendedFilesToUpdate.map((file) => `- ${file}`),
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
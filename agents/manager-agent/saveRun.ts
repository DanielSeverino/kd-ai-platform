import fs from 'node:fs';
import path from 'node:path';
import { ManagerRun } from './artifactContracts.ts';

function safeTimestamp(date: Date): string {
  return date.toISOString().replace(/[:.]/g, '-');
}

export function saveManagerRun(run: ManagerRun): {
  latestRunPath: string;
  latestSummaryPath: string;
  historyRunPath: string;
  historySummaryPath: string;
} {
  const now = new Date();
  const timestamp = safeTimestamp(now);

  const outputDir = path.resolve(process.cwd(), 'output');
  const historyDir = path.join(outputDir, 'history');

  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(historyDir, { recursive: true });

  const latestRunPath = path.join(outputDir, 'latest-run.json');
  const latestSummaryPath = path.join(outputDir, 'latest-summary.md');
  const historyRunPath = path.join(historyDir, `${timestamp}-run.json`);
  const historySummaryPath = path.join(historyDir, `${timestamp}-summary.md`);

  const summaryLines: string[] = [
    '# Manager Agent Summary',
    '',
    `- Request ID: \`${run.requestId}\``,
    `- Generated at: \`${run.generatedAt}\``,
    `- Status: \`${run.status}\``,
    '',
    '## User Goal',
    '',
    run.userGoal,
    '',
    '## Routing',
    '',
    `- Architect Agent: \`${run.routing.architectAgent}\``,
    `- Backend Agent: \`${run.routing.backendAgent}\``,
    `- Front-Web Agent: \`${run.routing.frontWebAgent}\``,
    '',
    '## Final Summary',
    '',
    `- Architectural Decision: ${run.finalSummary.architecturalDecision}`,
    `- Backend Generated: \`${run.finalSummary.backendGenerated}\``,
    `- Frontend Generated: \`${run.finalSummary.frontendGenerated}\``,
    '',
    '### Key Targets',
    ...run.finalSummary.keyTargets.map((item) => `- ${item}`),
    '',
    '### Warnings',
    ...(run.finalSummary.warnings.length > 0
      ? run.finalSummary.warnings.map((item) => `- ${item}`)
      : ['- none']),
    ''
  ];

  fs.writeFileSync(latestRunPath, JSON.stringify(run, null, 2), 'utf8');
  fs.writeFileSync(historyRunPath, JSON.stringify(run, null, 2), 'utf8');
  fs.writeFileSync(latestSummaryPath, summaryLines.join('\n'), 'utf8');
  fs.writeFileSync(historySummaryPath, summaryLines.join('\n'), 'utf8');

  return {
    latestRunPath,
    latestSummaryPath,
    historyRunPath,
    historySummaryPath
  };
}
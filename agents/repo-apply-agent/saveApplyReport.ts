import fs from 'node:fs';
import path from 'node:path';
import type { ApplyReport } from './artifactContracts.ts';

function safeTimestamp(date: Date): string {
  return date.toISOString().replace(/[:.]/g, '-');
}

export function saveApplyReport(report: ApplyReport): {
  latestReportPath: string;
  latestSummaryPath: string;
  historyReportPath: string;
  historySummaryPath: string;
} {
  const now = new Date();
  const timestamp = safeTimestamp(now);

  const outputDir = path.resolve(process.cwd(), 'output');
  const historyDir = path.join(outputDir, 'history');

  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(historyDir, { recursive: true });

  const latestReportPath = path.join(outputDir, 'latest-apply-report.json');
  const latestSummaryPath = path.join(outputDir, 'latest-summary.md');
  const historyReportPath = path.join(historyDir, `${timestamp}-apply-report.json`);
  const historySummaryPath = path.join(historyDir, `${timestamp}-summary.md`);

  const summaryLines: string[] = [
    '# Repo Apply Summary',
    '',
    `- Request ID: \`${report.requestId}\``,
    `- Generated at: \`${report.generatedAt}\``,
    `- Repo Root: \`${report.repoRoot}\``,
    `- Branch: \`${report.branchName}\``,
    '',
    '## Counts',
    '',
    `- Applied: ${report.summary.appliedCount}`,
    `- Skipped: ${report.summary.skippedCount}`,
    `- Failed: ${report.summary.failedCount}`,
    '',
    '## Results',
    ...report.results.map(
      (item) =>
        `- [${item.status}] ${item.targetPath} <- ${item.sourcePath} (${item.action})`
    ),
    ''
  ];

  fs.writeFileSync(latestReportPath, JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(historyReportPath, JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(latestSummaryPath, summaryLines.join('\n'), 'utf8');
  fs.writeFileSync(historySummaryPath, summaryLines.join('\n'), 'utf8');

  return {
    latestReportPath,
    latestSummaryPath,
    historyReportPath,
    historySummaryPath
  };
}
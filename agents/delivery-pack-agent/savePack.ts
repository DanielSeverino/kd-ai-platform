import fs from 'node:fs';
import path from 'node:path';
import type { DeliveryPack } from './artifactContracts.ts';

function safeTimestamp(date: Date): string {
  return date.toISOString().replace(/[:.]/g, '-');
}

export function saveDeliveryPack(pack: DeliveryPack): {
  latestPackPath: string;
  latestSummaryPath: string;
  historyPackPath: string;
  historySummaryPath: string;
} {
  const now = new Date();
  const timestamp = safeTimestamp(now);

  const outputDir = path.resolve(process.cwd(), 'output');
  const historyDir = path.join(outputDir, 'history');

  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(historyDir, { recursive: true });

  const latestPackPath = path.join(outputDir, 'latest-pack.json');
  const latestSummaryPath = path.join(outputDir, 'latest-summary.md');
  const historyPackPath = path.join(historyDir, `${timestamp}-pack.json`);
  const historySummaryPath = path.join(historyDir, `${timestamp}-summary.md`);

  const summaryLines: string[] = [
    '# Delivery Pack Summary',
    '',
    `- Request ID: \`${pack.requestId}\``,
    `- Generated at: \`${pack.generatedAt}\``,
    '',
    '## Goal',
    '',
    pack.userGoal,
    '',
    '## Summary',
    '',
    `- Architectural Decision: ${pack.summary.architecturalDecision}`,
    `- Primary Target: ${pack.summary.primaryTarget}`,
    `- Backend Included: \`${pack.summary.backendIncluded}\``,
    `- Frontend Included: \`${pack.summary.frontendIncluded}\``,
    '',
    '## Key Targets',
    ...pack.summary.keyTargets.map((target) => `- ${target}`),
    '',
    '## Suggested Repo Patch Map',
    ...pack.repoPatchMap.map(
      (item) =>
        `- [${item.sourceAgent}] ${item.sourcePath} -> ${item.suggestedTargetPath} (${item.action})`
    ),
    '',
    '## Suggested Docs',
    ...pack.packageContents.docsSuggested.map((doc) => `- ${doc}`),
    ''
  ];

  fs.writeFileSync(latestPackPath, JSON.stringify(pack, null, 2), 'utf8');
  fs.writeFileSync(historyPackPath, JSON.stringify(pack, null, 2), 'utf8');
  fs.writeFileSync(latestSummaryPath, summaryLines.join('\n'), 'utf8');
  fs.writeFileSync(historySummaryPath, summaryLines.join('\n'), 'utf8');

  return {
    latestPackPath,
    latestSummaryPath,
    historyPackPath,
    historySummaryPath
  };
}
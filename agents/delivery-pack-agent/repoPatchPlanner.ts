import type {
  ArchitectDecision,
  FrontendDelivery,
  RepoPatchItem
} from './artifactContracts.ts';

function normalizeFrontendTarget(normalized: string): string {
  if (normalized.startsWith('routes/')) {
    return `apps/front-web/src/${normalized}`;
  }

  if (normalized.startsWith('lib/')) {
    return `apps/front-web/src/${normalized}`;
  }

  if (normalized.startsWith('src/lib/core/templates/')) {
    return `apps/front-web/${normalized}`;
  }

  return `apps/front-web/src/${normalized}`;
}

export function buildRepoPatchMap(input: {
  architectDecision: ArchitectDecision | null;
  frontendDelivery: FrontendDelivery | null;
}): RepoPatchItem[] {
  const items: RepoPatchItem[] = [];

  if (input.frontendDelivery) {
    for (const file of input.frontendDelivery.artifacts.generatedFiles) {
      const normalized = file.path.replace(/^generated-files[\\/]/, '').replace(/\\/g, '/');

      items.push({
        sourceAgent: 'front-web-agent',
        sourcePath: `../front-web-agent/output/generated-files/${normalized}`,
        suggestedTargetPath: normalizeFrontendTarget(normalized),
        action: normalized.includes('/templates/') ? 'review-first' : 'create',
        reason: normalized.includes('/templates/')
          ? 'Template override requires manual review'
          : 'Generated front-web artifact mapped to safe front target'
      });
    }
  }

  if (input.architectDecision?.decision?.target) {
    items.push({
      sourceAgent: 'architect-agent',
      sourcePath: '../architect-agent/output/latest-decision.json',
      suggestedTargetPath: `docs/services/${input.architectDecision.decision.target}.md`,
      action: 'review-first',
      reason: 'Documentation update should always be reviewed'
    });
  }

  return items;
}
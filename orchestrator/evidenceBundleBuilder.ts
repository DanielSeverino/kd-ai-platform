import fs from 'node:fs';
import path from 'node:path';
import type { EvidenceBundle, FeatureModel } from './artifactContracts.js';
import { workspaceConfig } from './workspaceConfig.js';

function walkDir(root: string, maxDepth = 8): string[] {
  const results: string[] = [];

  function walk(current: string, depth: number): void {
    if (depth > maxDepth) return;
    if (!fs.existsSync(current)) return;

    const entries = fs.readdirSync(current, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      results.push(fullPath);
      if (entry.isDirectory()) walk(fullPath, depth + 1);
    }
  }

  walk(root, 0);
  return results;
}

function rel(p: string): string {
  return path.relative(workspaceConfig.workspaceRoot, p).replace(/\\/g, '/');
}

function normalize(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function pushUnique(
  arr: Array<{ path: string; reason: string }>,
  item: { path: string; reason: string }
) {
  if (!arr.some((x) => x.path === item.path)) arr.push(item);
}

export function buildEvidenceBundle(featureModel: FeatureModel): EvidenceBundle {
  const docsEvidence: Array<{ path: string; reason: string }> = [];
  const codeEvidence: Array<{ path: string; reason: string }> = [];
  const contractEvidence: Array<{ path: string; reason: string }> = [];
  const designEvidence: Array<{ path: string; reason: string }> = [];

  const bbgRoot = workspaceConfig.bbgRoot;
  const allPaths = walkDir(bbgRoot, 8).map(rel);

  for (const p of allPaths) {
    const n = normalize(p);

    if (n.startsWith('igaming/docs/')) {
      if (
        n.includes('architecture') ||
        n.includes('patterns') ||
        n.includes('services') ||
        n.includes(featureModel.primaryService ?? '')
      ) {
        pushUnique(docsEvidence, { path: p, reason: 'Architecture/service documentation relevant to feature' });
      }
    }

    if (n.startsWith('igaming/packages/contracts/')) {
      if (n.includes('auth') || n.includes('login') || n.includes('twofactor') || n.includes('reset')) {
        pushUnique(contractEvidence, { path: p, reason: 'Shared contracts relevant to auth flow' });
      }
    }

    if (n.includes('apps/front-web/src/routes/(auth)')) {
      pushUnique(codeEvidence, { path: p, reason: 'Existing auth route group in front-web' });
    }

    if (n.includes('apps/front-web/src/lib/core/templates/')) {
      pushUnique(codeEvidence, { path: p, reason: 'Existing template or override location in front-web' });
    }

    if (featureModel.primaryService && n.includes(`services/${featureModel.primaryService}/`)) {
      pushUnique(codeEvidence, { path: p, reason: 'Primary backend service evidence' });
    }

    for (const bff of featureModel.bffs) {
      if (n.includes(`services/${bff}/`)) {
        pushUnique(codeEvidence, { path: p, reason: `BFF evidence for ${bff}` });
      }
    }
  }

  const figmaHint = process.env.FIGMA_FILE_URL?.trim();
  if (figmaHint) {
    designEvidence.push({
      path: figmaHint,
      reason: 'Figma handoff configured by environment'
    });
  }

  return {
    docsEvidence: docsEvidence.slice(0, 40),
    codeEvidence: codeEvidence.slice(0, 80),
    contractEvidence: contractEvidence.slice(0, 30),
    designEvidence,
    featureModel
  };
}
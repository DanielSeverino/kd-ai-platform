import { BackendPatternMatch } from './artifactContracts.ts';

type ManifestNode = {
  name: string;
  path: string;
  category: string;
  detectedType: string;
  importantFiles?: string[];
};

type ManifestSection = {
  name: string;
  nodes?: ManifestNode[];
};

type ProjectManifest = {
  sections: ManifestSection[];
};

export function inspectProjectPatterns(input: {
  projectManifest: any;
  target: string;
  suggestedBFFTargets: string[];
}): BackendPatternMatch[] {
  const manifest = input.projectManifest as ProjectManifest;
  const target = input.target.toLowerCase();
  const matches: BackendPatternMatch[] = [];

  const allNodes = manifest.sections.flatMap((section) => section.nodes ?? []);

  for (const node of allNodes) {
    const nodeName = node.name.toLowerCase();
    const nodePath = node.path.toLowerCase();

    if (nodeName === target || nodePath.includes(target)) {
      matches.push({
        referencePath: node.path,
        referenceType:
          node.category === 'service'
            ? (node.name.startsWith('api-') ? 'bff' : 'service')
            : node.category === 'package'
            ? 'package'
            : 'unknown',
        reason: 'Exact or near-exact target match in monorepo'
      });
    }
  }

  for (const bff of input.suggestedBFFTargets) {
    const bffLower = bff.toLowerCase();

    for (const node of allNodes) {
      const nodeName = node.name.toLowerCase();
      const nodePath = node.path.toLowerCase();

      if (nodeName === bffLower || nodePath.includes(bffLower)) {
        matches.push({
          referencePath: node.path,
          referenceType: 'bff',
          reason: `Suggested BFF target match for ${bff}`
        });
      }
    }
  }

  if (matches.length === 0) {
    const fallbackService = allNodes.find(
      (node) => node.category === 'service' && !node.name.startsWith('api-')
    );

    if (fallbackService) {
      matches.push({
        referencePath: fallbackService.path,
        referenceType: 'service',
        reason: 'Fallback generic service pattern from monorepo'
      });
    }
  }

  return dedupeMatches(matches);
}

function dedupeMatches(items: BackendPatternMatch[]): BackendPatternMatch[] {
  const seen = new Set<string>();
  const result: BackendPatternMatch[] = [];

  for (const item of items) {
    const key = `${item.referenceType}:${item.referencePath}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }

  return result;
}
import { FrontendPatternMatch } from './artifactContracts.ts';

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

export function inspectFrontendPatterns(input: {
  projectManifest: any;
  targetApp: string;
}): FrontendPatternMatch[] {
  const manifest = input.projectManifest as ProjectManifest;
  const allNodes = manifest.sections.flatMap((section) => section.nodes ?? []);
  const matches: FrontendPatternMatch[] = [];
  const targetAppLower = input.targetApp.toLowerCase();

  for (const node of allNodes) {
    const nodeName = node.name.toLowerCase();
    const nodePath = node.path.toLowerCase();

    if (node.category === 'app' && (nodeName === targetAppLower || nodePath.includes(targetAppLower))) {
      matches.push({
        referencePath: node.path,
        referenceType: 'app',
        reason: 'Target app match in monorepo'
      });

      for (const importantFile of node.importantFiles ?? []) {
        if (importantFile.includes('/src')) {
          matches.push({
            referencePath: importantFile,
            referenceType: 'route',
            reason: 'Important source folder for target app'
          });
        }
      }
    }
  }

  if (matches.length === 0) {
    const fallbackApp = allNodes.find((node) => node.category === 'app');
    if (fallbackApp) {
      matches.push({
        referencePath: fallbackApp.path,
        referenceType: 'app',
        reason: 'Fallback app reference from monorepo'
      });
    }
  }

  return dedupeMatches(matches);
}

function dedupeMatches(items: FrontendPatternMatch[]): FrontendPatternMatch[] {
  const seen = new Set<string>();
  const result: FrontendPatternMatch[] = [];

  for (const item of items) {
    const key = `${item.referenceType}:${item.referencePath}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }

  return result;
}
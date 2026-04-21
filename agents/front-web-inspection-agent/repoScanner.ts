import fs from 'node:fs';
import path from 'node:path';
import type { RouteMatch, ComponentMatch, TemplateMatch } from './artifactContracts.ts';

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function walkDir(root: string, maxDepth = 8): string[] {
  const results: string[] = [];

  function walk(current: string, depth: number): void {
    if (depth > maxDepth) return;
    if (!fs.existsSync(current)) return;

    const entries = fs.readdirSync(current, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      results.push(fullPath);

      if (entry.isDirectory()) {
        walk(fullPath, depth + 1);
      }
    }
  }

  walk(root, 0);
  return results;
}

/**
 * Keywords derivadas do feature model para busca no repo.
 * Substitui o hardcode de auth/login/signin/forgot/reset por termos do domínio real.
 */
function buildFeatureKeywords(input: {
  featureType: string;
  domain: string;
  flows: string[];
  entities: string[];
}): string[] {
  const kw = new Set<string>();

  kw.add(input.domain);
  kw.add(input.featureType.replace(/_flow$|_feature$|_experience$/, ''));

  for (const flow of input.flows) {
    kw.add(flow);
    kw.add(flow.replace(/_/g, '-'));
    kw.add(flow.replace(/_/g, ''));
  }

  for (const entity of input.entities) {
    kw.add(entity);
    kw.add(entity.replace(/_/g, '-'));
    kw.add(entity.replace(/_/g, ''));
  }

  // Remove keywords muito curtas que causariam falsos positivos
  return [...kw].filter((k) => k.length >= 4);
}

export function scanFrontWebStructure(
  appRoot: string,
  userGoal: string,
  featureModel: {
    featureType: string;
    domain: string;
    flows: string[];
    entities: string[];
  }
): {
  routeGroups: RouteMatch[];
  featureRelatedRoutes: RouteMatch[];
  sharedComponents: ComponentMatch[];
  featureComponents: ComponentMatch[];
  templates: TemplateMatch[];
} {
  const allPaths = walkDir(appRoot, 10);
  const keywords = buildFeatureKeywords(featureModel);

  const routeGroups: RouteMatch[] = [];
  const featureRelatedRoutes: RouteMatch[] = [];
  const sharedComponents: ComponentMatch[] = [];
  const featureComponents: ComponentMatch[] = [];

  const templatesRoot = path.join(appRoot, 'src', 'lib', 'core', 'templates');
  const templates: TemplateMatch[] = [];

  const matchesFeature = (relLower: string): boolean => {
    return keywords.some((kw) => relLower.includes(kw));
  };

  for (const fullPath of allPaths) {
    const relative = path.relative(appRoot, fullPath).replace(/\\/g, '/');
    const relLower = normalize(relative);

    if (!relative) continue;

    if (relative.includes('/routes/(') || relative.startsWith('src/routes/(')) {
      routeGroups.push({
        path: relative,
        kind: 'route-group',
        reason: 'Existing SvelteKit route group detected'
      });
    }

    if (matchesFeature(relLower) && relLower.includes('/routes/')) {
      featureRelatedRoutes.push({
        path: relative,
        kind: relative.endsWith('+page.svelte')
          ? 'route-page'
          : relative.endsWith('+layout.svelte')
          ? 'layout'
          : relLower.includes('/routes/(')
          ? 'route-group'
          : 'unknown',
        reason: `Route related to feature ${featureModel.featureType}`
      });
    }

    if (relLower.includes('src/lib/components') && fullPath.endsWith('.svelte')) {
      sharedComponents.push({
        path: relative,
        reason: 'Existing reusable Svelte component detected'
      });

      if (matchesFeature(relLower)) {
        featureComponents.push({
          path: relative,
          reason: `Component related to feature ${featureModel.featureType}`
        });
      }
    }
  }

  if (fs.existsSync(templatesRoot)) {
    const templateDirs = fs
      .readdirSync(templatesRoot, { withFileTypes: true })
      .filter((entry) => entry.isDirectory());

    for (const dir of templateDirs) {
      const templatePath = path.join(templatesRoot, dir.name);
      const files = walkDir(templatePath, 4)
        .filter((file) => fs.existsSync(file) && fs.statSync(file).isFile())
        .map((file) => path.relative(appRoot, file).replace(/\\/g, '/'));

      templates.push({
        name: dir.name,
        path: path.relative(appRoot, templatePath).replace(/\\/g, '/'),
        files
      });
    }
  }

  return {
    routeGroups: dedupeRouteMatches(routeGroups),
    featureRelatedRoutes: dedupeRouteMatches(featureRelatedRoutes),
    sharedComponents: dedupeComponentMatches(sharedComponents),
    featureComponents: dedupeComponentMatches(featureComponents),
    templates
  };
}

function dedupeRouteMatches(items: RouteMatch[]): RouteMatch[] {
  const seen = new Set<string>();
  const result: RouteMatch[] = [];

  for (const item of items) {
    const key = `${item.kind}:${item.path}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }

  return result;
}

function dedupeComponentMatches(items: ComponentMatch[]): ComponentMatch[] {
  const seen = new Set<string>();
  const result: ComponentMatch[] = [];

  for (const item of items) {
    if (seen.has(item.path)) continue;
    seen.add(item.path);
    result.push(item);
  }

  return result;
}

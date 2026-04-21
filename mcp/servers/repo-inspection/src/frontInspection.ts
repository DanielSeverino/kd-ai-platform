import path from 'node:path';
import { ensureDirExists, walkDir, toRepoRelative } from './fsUtils.js';

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function inspectFrontWeb(repoRoot: string, userGoal = '') {
  const appRoot = path.join(repoRoot, 'apps', 'front-web');
  ensureDirExists(appRoot);

  const allPaths = walkDir(appRoot, 10);
  const goal = normalize(userGoal);

  const routeGroups: string[] = [];
  const authRoutes: string[] = [];
  const publicRoutes: string[] = [];
  const sharedComponents: string[] = [];
  const authComponents: string[] = [];
  const apiFiles: string[] = [];
  const stores: string[] = [];
  const templateRegistry: string[] = [];
  const templatesRoot = path.join(appRoot, 'src', 'lib', 'core', 'templates');

  const templates: Array<{
    name: string;
    path: string;
    authOverrides: string[];
    files: string[];
  }> = [];

  for (const fullPath of allPaths) {
    const rel = toRepoRelative(appRoot, fullPath);
    const relLower = normalize(rel);

    if (!rel) continue;

    if (rel.includes('src/routes/(')) {
      routeGroups.push(rel);
    }

    if (
      relLower.includes('src/routes/(auth)') ||
      relLower.includes('/login') ||
      relLower.includes('/forgot') ||
      relLower.includes('/reset')
    ) {
      authRoutes.push(rel);
    }

    if (relLower.includes('src/routes/(public)')) {
      publicRoutes.push(rel);
    }

    if (relLower.includes('src/lib/components') && rel.endsWith('.svelte')) {
      sharedComponents.push(rel);
    }

    if (
      (relLower.includes('auth') ||
        relLower.includes('login') ||
        relLower.includes('forgot') ||
        relLower.includes('reset') ||
        goal.includes('2fa')) &&
      rel.endsWith('.svelte')
    ) {
      authComponents.push(rel);
    }

    if (relLower.includes('src/lib/api/') && (rel.endsWith('.ts') || rel.endsWith('.js'))) {
      apiFiles.push(rel);
    }

    if (relLower.includes('src/lib/stores/') && (rel.endsWith('.ts') || rel.endsWith('.js'))) {
      stores.push(rel);
    }

    if (relLower.endsWith('src/lib/core/layout-engine/template-registry.ts')) {
      templateRegistry.push(rel);
    }
  }

  const templateDirs = walkDir(templatesRoot, 1)
    .filter((p) => p !== templatesRoot)
    .filter((p) => p.split(path.sep).length === templatesRoot.split(path.sep).length + 1);

  for (const fullPath of templateDirs) {
    const files = walkDir(fullPath, 4)
      .filter((p) => p.endsWith('.svelte') || p.endsWith('.ts'))
      .map((p) => toRepoRelative(appRoot, p));

    const authOverrides = files.filter((file) =>
      normalize(file).includes('/components/auth/')
    );

    templates.push({
      name: path.basename(fullPath),
      path: toRepoRelative(appRoot, fullPath),
      authOverrides,
      files
    });
  }

  const targetRouteRoot =
    authRoutes.find((p) => p.includes('src/routes/(auth)')) ??
    authRoutes.find((p) => p.includes('src/routes/auth')) ??
    null;

  return {
    repoRoot,
    appRoot: toRepoRelative(repoRoot, appRoot),
    routeGroups: Array.from(new Set(routeGroups)).sort(),
    authRoutes: Array.from(new Set(authRoutes)).sort(),
    publicRoutes: Array.from(new Set(publicRoutes)).sort(),
    sharedComponents: Array.from(new Set(sharedComponents)).sort(),
    authComponents: Array.from(new Set(authComponents)).sort(),
    apiFiles: Array.from(new Set(apiFiles)).sort(),
    stores: Array.from(new Set(stores)).sort(),
    templateRegistry,
    templates,
    strategy: {
      targetRouteRoot,
      shouldUseExistingAuthGroup: Boolean(targetRouteRoot),
      shouldCreateSharedAuthComponents: true,
      shouldCreateTemplateOverrides: templates.length > 0,
      templateNames: templates.map((t) => t.name)
    }
  };
}
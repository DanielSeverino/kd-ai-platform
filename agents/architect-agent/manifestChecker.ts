import fs from 'node:fs';
import path from 'node:path';

type ManifestNode = {
  name: string;
  path: string;
  category: string;
  detectedType: string;
};

type ManifestSection = {
  name: string;
  nodes?: ManifestNode[];
};

type ProjectManifest = {
  repository: string;
  sections: ManifestSection[];
};

type DocumentCatalogEntry = {
  path: string;
  content?: string;
};

export type ExistenceCheckResult = {
  entity: string;
  existsInRepository: boolean;
  repositoryMatches: string[];
  existsInDocs: boolean;
  documentMatches: string[];
};

function loadJsonFile<T>(relativePathFromAgent: string): T {
  const filePath = path.resolve(process.cwd(), relativePathFromAgent);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Required file not found: ${filePath}`);
  }

  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
}

export function checkEntitiesExistence(entities: string[]): ExistenceCheckResult[] {
  const manifest = loadJsonFile<ProjectManifest>(
    '../../integrations/github/output/bbg-project-manifest.json'
  );

  const documentCatalog = loadJsonFile<DocumentCatalogEntry[]>(
    '../../integrations/github/output/bbg-document-catalog.json'
  );

  const allNodes = manifest.sections.flatMap((section) => section.nodes ?? []);
  const allDocPaths = documentCatalog.map((doc) => doc.path);

  return entities.map((entity) => {
    const entityLower = entity.toLowerCase();

    const repositoryMatches = allNodes
      .filter(
        (node) =>
          node.name.toLowerCase().includes(entityLower) ||
          node.path.toLowerCase().includes(entityLower)
      )
      .map((node) => `${node.category}:${node.path}`);

    const documentMatches = allDocPaths.filter((docPath) =>
      docPath.toLowerCase().includes(entityLower)
    );

    return {
      entity,
      existsInRepository: repositoryMatches.length > 0,
      repositoryMatches,
      existsInDocs: documentMatches.length > 0,
      documentMatches
    };
  });
}
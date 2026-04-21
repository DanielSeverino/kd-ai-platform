export type BBGContext = {
  repository: string;
  generatedAt: string;

  principles: string[];
  architecture: string[];
  services: string[];
  patterns: string[];
  decisions: string[];

  domains: {
    core: string[];
    edge: string[];
    support: string[];
  };

  rawDocuments: Array<{
    path: string;
    content: string;
  }>;
};
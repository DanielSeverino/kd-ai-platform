import { BBGContext } from './contextTypes.js';

function extractLines(content: string, keyword: string): string[] {
  return content
    .split('\n')
    .filter(line => line.toLowerCase().includes(keyword));
}

export function buildContext(docs: Array<{ path: string; content: string }>): BBGContext {
  const context: BBGContext = {
    repository: '',
    generatedAt: new Date().toISOString(),
    principles: [],
    architecture: [],
    services: [],
    patterns: [],
    decisions: [],
    domains: {
      core: [],
      edge: [],
      support: []
    },
    rawDocuments: docs
  };

  for (const doc of docs) {
    const content = doc.content.toLowerCase();

    if (doc.path.includes('architecture')) {
      context.architecture.push(doc.path);
    }

    if (doc.path.includes('services')) {
      context.services.push(doc.path);
    }

    if (doc.path.includes('patterns')) {
      context.patterns.push(doc.path);
    }

    if (doc.path.includes('decisions')) {
      context.decisions.push(doc.path);
    }

    // Heurística de domínio
    if (content.includes('ledger') || content.includes('payments')) {
      context.domains.core.push(doc.path);
    }

    if (content.includes('api-wl') || content.includes('bff')) {
      context.domains.edge.push(doc.path);
    }

    if (content.includes('featureflag') || content.includes('tenant')) {
      context.domains.support.push(doc.path);
    }

    context.principles.push(...extractLines(content, 'must'));
    context.principles.push(...extractLines(content, 'should'));
  }

  return context;
}
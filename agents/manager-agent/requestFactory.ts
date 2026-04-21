import 'dotenv/config';
import { AgentRequest } from './artifactContracts.ts';

function buildRequestId(): string {
  const now = new Date();
  const stamp = now.toISOString().replace(/[:.]/g, '-');
  return `req-${stamp}`;
}

function envOrDefault(name: string, fallback: string): string {
  return process.env[name]?.trim() || fallback;
}

function inferScope(userGoal: string): AgentRequest['scope'] {
  const text = userGoal.toLowerCase();

  const needsFrontend =
    text.includes('front') ||
    text.includes('frontend') ||
    text.includes('tela') ||
    text.includes('ui') ||
    text.includes('svelte') ||
    text.includes('front-web') ||
    text.includes('login') ||
    text.includes('2fa') ||
    text.includes('esqueci a senha') ||
    text.includes('template') ||
    text.includes('brand') ||
    text.includes('white label');

  const needsBackend =
    text.includes('service') ||
    text.includes('serviço') ||
    text.includes('backend') ||
    text.includes('api') ||
    text.includes('bff') ||
    text.includes('endpoint') ||
    text.includes('payments') ||
    text.includes('pagamento') ||
    text.includes('login') ||
    text.includes('2fa') ||
    text.includes('senha') ||
    text.includes('auth') ||
    text.includes('autenticação') ||
    text.includes('autenticacao');

  return {
    needsArchitecture: true,
    needsBackend,
    needsFrontend
  };
}

export function createAgentRequest(userGoal: string): AgentRequest {
  return {
    requestId: buildRequestId(),
    createdAt: new Date().toISOString(),
    source: 'manager-agent',
    userGoal,
    scope: inferScope(userGoal),
    constraints: {
      mustFollowBBGDocs: true,
      mustRespectADRs: true,
      mustUseExistingServicesWhenPossible: true
    },
    contextRefs: {
      institutionalContextPath: envOrDefault(
        'INSTITUTIONAL_CONTEXT_PATH',
        '../../integrations/github/output/bbg-institutional-context.json'
      ),
      projectManifestPath: envOrDefault(
        'PROJECT_MANIFEST_PATH',
        '../../integrations/github/output/bbg-project-manifest.json'
      ),
      documentCatalogPath: envOrDefault(
        'DOCUMENT_CATALOG_PATH',
        '../../integrations/github/output/bbg-document-catalog.json'
      )
    }
  };
}
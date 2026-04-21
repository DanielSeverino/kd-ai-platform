import fs from 'node:fs';
import path from 'node:path';
import { getWorkspaceConfig } from '../workspace/workspaceConfig.ts';

/**
 * Constrói o evidence bundle a partir dos resultados reais das inspeções MCP.
 *
 * Recebe os outputs diretos do manager orchestrator (que já executou as inspeções),
 * em vez de fazer leitura de disco por conta própria.
 *
 * Os campos frontInspection, backendInspection, frontExamples e backendExamples
 * são os resultados brutos dos MCP servers passados pelo orquestrador.
 */
export function buildEvidenceBundle(input: {
  featureType: string;
  frontInspection: unknown;
  backendInspection: unknown;
  frontExamples: unknown;
  backendExamples: unknown;
}): Record<string, unknown> {
  const ws = getWorkspaceConfig();

  // Docs: carrega apenas os que existem de verdade no repo
  const docCandidates = [
    'docs/architecture/001-platform-overview.md',
    'docs/architecture/002-core-principles.md',
    'docs/patterns/frontend-web-architecture.md',
    'docs/patterns/contracts-and-shared-packages.md',
    `docs/services/${featureTypeToServiceDoc(input.featureType)}`
  ];

  const existingDocs = docCandidates
    .map((p) => path.join(ws.bbgRoot, p))
    .filter((p) => fs.existsSync(p));

  // Contratos: lista de arquivos em packages/contracts que existem
  const contractsRoot = path.join(ws.bbgRoot, 'packages', 'contracts');
  const contractFiles = walkDir(contractsRoot, 3);

  return {
    featureType: input.featureType,
    collectedAt: new Date().toISOString(),
    docs: { files: existingDocs },
    contracts: { files: contractFiles },
    frontInspection: input.frontInspection,
    backendInspection: input.backendInspection,
    frontExamples: input.frontExamples,
    backendExamples: input.backendExamples
  };
}

function featureTypeToServiceDoc(featureType: string): string {
  const map: Record<string, string> = {
    auth_flow: 'auth-service/README.md',
    payment_flow: 'payments-service/README.md',
    wallet_flow: 'wallet-ledger-service/README.md',
    game_experience: 'casino-gateway-service/README.md',
    tenant_config: 'tenant-config-service/README.md',
    player_flow: 'player-service/README.md',
    risk_flow: 'risk-service/README.md'
  };
  return map[featureType] ?? 'README.md';
}

function walkDir(root: string, maxDepth = 4): string[] {
  const out: string[] = [];
  if (!fs.existsSync(root)) return out;

  const go = (cur: string, depth: number) => {
    if (depth > maxDepth) return;
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const p = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        go(p, depth + 1);
      } else {
        out.push(p);
      }
    }
  };

  go(root, 0);
  return out;
}

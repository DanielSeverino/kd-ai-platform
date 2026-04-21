import fs from 'node:fs';
import path from 'node:path';
import { getWorkspaceConfig } from '../workspace/workspaceConfig.ts';

const CORE_DOCS = [
  'docs/architecture/001-platform-overview.md',
  'docs/architecture/002-core-principles.md',
  'docs/patterns/frontend-web-architecture.md',
  'docs/patterns/contracts-and-shared-packages.md',
  'docs/adr/ADR-001.md',
  'docs/adr/ADR-003.md',
  'docs/adr/ADR-004.md',
  'docs/adr/ADR-006.md'
];

const FEATURE_DOCS: Record<string, string[]> = {
  auth_flow: ['docs/architecture/003-identity-and-auth.md', 'docs/services/auth-service/README.md'],
  payment_flow: ['docs/services/payments-service/README.md'],
  wallet_flow: ['docs/services/wallet-ledger-service/README.md'],
  game_experience: ['docs/services/casino-gateway-service/README.md'],
  tenant_config: ['docs/services/tenant-config-service/README.md'],
  player_flow: ['docs/services/player-service/README.md'],
  risk_flow: ['docs/services/risk-service/README.md']
};

/**
 * Carrega evidências de documentação do BBG para um dado tipo de feature.
 * Retorna apenas os arquivos que existem em disco — não lança erro para os ausentes.
 */
export function loadDocsEvidence(featureType: string): { files: string[] } {
  let bbgRoot: string;
  try {
    bbgRoot = getWorkspaceConfig().bbgRoot;
  } catch {
    return { files: [] };
  }

  const candidates = [
    ...CORE_DOCS,
    ...(FEATURE_DOCS[featureType] ?? [])
  ];

  const files = candidates
    .map((rel) => path.join(bbgRoot, rel))
    .filter((p) => fs.existsSync(p));

  return { files };
}

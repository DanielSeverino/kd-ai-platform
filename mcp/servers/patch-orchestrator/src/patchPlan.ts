type PatchOperation =
  | 'create-new-file'
  | 'insert-into-existing-file'
  | 'review-first';

const PROTECTED_FILES = [
  '/router.go',
  '/main.go',
  '/config.go',
  '/handlers.go',
  '+layout.svelte',
  'template-registry.ts'
];

function isProtectedFile(targetFile: string): boolean {
  const normalized = targetFile.replace(/\\/g, '/').toLowerCase();
  return PROTECTED_FILES.some((p) => normalized.endsWith(p.toLowerCase()));
}

function safeOperation(targetFile: string, preferred: PatchOperation): PatchOperation {
  if (isProtectedFile(targetFile)) {
    return preferred === 'create-new-file' ? 'review-first' : 'insert-into-existing-file';
  }
  return preferred;
}

/**
 * Constrói o patch plan de backend a partir dos dados reais de inspeção.
 *
 * primaryService e bffs vêm do feature model (classificação real).
 * Os paths gerados refletem a estrutura real do serviço encontrada no repo.
 */
export function buildBackendPatchPlan(input: {
  primaryService: string;
  bffs: string[];
  feature: string;
}) {
  const target = input.primaryService;
  const featureLower = input.feature.toLowerCase();

  // Determina o tipo de handler a criar com base no feature
  const isAuth = /auth|login|2fa|forgot|reset|password|signup/.test(featureLower);
  const isPayment = /payment|deposit|withdrawal|pix|cashout/.test(featureLower);
  const isWallet = /wallet|balance|ledger|credit|debit/.test(featureLower);
  const isPlayer = /player|profile|kyc|account/.test(featureLower);

  // Handlers a criar (novos arquivos — nunca replace de handlers.go existente)
  const handlerFiles: Array<{ targetFile: string; operation: PatchOperation; reason: string }> = [];

  if (isAuth) {
    handlerFiles.push(
      { targetFile: `services/${target}/internal/httpapi/login_handler.go`, operation: 'create-new-file', reason: 'Login handler' },
      { targetFile: `services/${target}/internal/httpapi/two_factor_handler.go`, operation: 'create-new-file', reason: '2FA handler' },
      { targetFile: `services/${target}/internal/httpapi/forgot_password_handler.go`, operation: 'create-new-file', reason: 'Forgot password handler' },
      { targetFile: `services/${target}/internal/httpapi/reset_password_handler.go`, operation: 'create-new-file', reason: 'Reset password handler' }
    );
  } else if (isPayment) {
    handlerFiles.push(
      { targetFile: `services/${target}/internal/httpapi/deposit_handler.go`, operation: 'create-new-file', reason: 'Deposit handler' },
      { targetFile: `services/${target}/internal/httpapi/withdrawal_handler.go`, operation: 'create-new-file', reason: 'Withdrawal handler' }
    );
  } else if (isWallet) {
    handlerFiles.push(
      { targetFile: `services/${target}/internal/httpapi/balance_handler.go`, operation: 'create-new-file', reason: 'Balance handler' }
    );
  } else if (isPlayer) {
    handlerFiles.push(
      { targetFile: `services/${target}/internal/httpapi/profile_handler.go`, operation: 'create-new-file', reason: 'Profile handler' }
    );
  } else {
    // Genérico — cria um handler com nome baseado no feature slug
    const slug = featureLower.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    handlerFiles.push(
      { targetFile: `services/${target}/internal/httpapi/${slug}_handler.go`, operation: 'create-new-file', reason: `${feature} handler` }
    );
  }

  // BFFs: inserção de rotas nos routers existentes (nunca replace completo)
  const bffPatches = input.bffs.map((bff) => {
    const routerPath = bff === 'api-backoffice'
      ? `services/${bff}/internal/server/router.go`
      : `services/${bff}/internal/httpapi/router.go`;
    return {
      targetFile: routerPath,
      operation: safeOperation(routerPath, 'insert-into-existing-file') as PatchOperation,
      reason: `Register new routes in ${bff} — insert only, never replace`
    };
  });

  // Contratos: novos arquivos em packages/contracts
  const contractFiles: Array<{ targetFile: string; operation: PatchOperation; reason: string }> = [];
  if (isAuth) {
    contractFiles.push(
      { targetFile: `packages/contracts/${target}/auth_contract.go`, operation: 'create-new-file', reason: 'Auth contract types' }
    );
  }

  const patchItems = [...handlerFiles, ...bffPatches, ...contractFiles];

  return {
    primaryTarget: target,
    patchItems,
    docsUpdates: [
      { targetFile: `docs/services/${target}/README.md`, reason: 'Document new endpoint behavior' }
    ]
  };
}

/**
 * Constrói o patch plan de frontend usando a estrutura real encontrada no repo.
 *
 * targetRouteRoot vem da inspeção real do front-web.
 * templates vem do template-registry real do BBG.
 */
export function buildFrontPatchPlan(input: {
  targetRouteRoot: string | null;
  templates: string[];
  feature: string;
}) {
  const featureLower = input.feature.toLowerCase();

  // Determina o route group baseado no que foi encontrado na inspeção
  const routeBase = input.targetRouteRoot
    ? input.targetRouteRoot.includes('(auth)')
      ? 'apps/front-web/src/routes/(auth)'
      : `apps/front-web/src/routes/${input.targetRouteRoot}`
    : 'apps/front-web/src/routes/(auth)';

  const isAuth = /auth|login|2fa|forgot|reset|password|signup/.test(featureLower);
  const isPayment = /payment|deposit|withdrawal|pix|cashout/.test(featureLower);
  const isWallet = /wallet|balance/.test(featureLower);

  // Pages: rotas novas dentro do route group correto
  const pageFiles: Array<{ targetFile: string; operation: PatchOperation; reason: string }> = [];

  if (isAuth) {
    pageFiles.push(
      { targetFile: `${routeBase}/login/+page.svelte`, operation: 'create-new-file', reason: 'Login page' },
      { targetFile: `${routeBase}/forgot-password/+page.svelte`, operation: 'create-new-file', reason: 'Forgot password page' },
      { targetFile: `${routeBase}/reset-password/+page.svelte`, operation: 'create-new-file', reason: 'Reset password page' }
    );
  } else if (isPayment) {
    pageFiles.push(
      { targetFile: `apps/front-web/src/routes/(app)/cashier/+page.svelte`, operation: 'create-new-file', reason: 'Cashier page' }
    );
  } else if (isWallet) {
    pageFiles.push(
      { targetFile: `apps/front-web/src/routes/(app)/wallet/+page.svelte`, operation: 'create-new-file', reason: 'Wallet page' }
    );
  }

  // Componentes compartilhados (shared base)
  const componentSlug = featureLower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const sharedComponents: Array<{ targetFile: string; operation: PatchOperation; reason: string }> = [
    {
      targetFile: `apps/front-web/src/lib/components/${componentSlug}/index.svelte`,
      operation: 'create-new-file',
      reason: 'Shared base component'
    }
  ];

  // Template overrides — um por template encontrado no repo
  const templateOverrides = input.templates.map((template) => ({
    targetFile: `apps/front-web/src/lib/core/templates/${template}/components/${componentSlug}/index.svelte`,
    operation: 'create-new-file' as PatchOperation,
    reason: `Template override for ${template}`
  }));

  const patchItems = [...pageFiles, ...sharedComponents, ...templateOverrides];

  return { patchItems };
}

export function classifyPatchRisk(targetFile: string) {
  const lower = targetFile.replace(/\\/g, '/').toLowerCase();

  if (isProtectedFile(lower)) {
    return {
      targetFile,
      risk: 'high',
      guidance: 'Arquivo protegido. Use insert-into-existing-file ou review-first.'
    };
  }

  if (
    lower.includes('/internal/httpapi/') ||
    lower.endsWith('.svelte') ||
    lower.endsWith('_handler.go') ||
    lower.endsWith('_client.go')
  ) {
    return {
      targetFile,
      risk: 'medium',
      guidance: 'Geralmente seguro para create-new-file. Revise imports e wiring.'
    };
  }

  return {
    targetFile,
    risk: 'low',
    guidance: 'Baixo risco.'
  };
}

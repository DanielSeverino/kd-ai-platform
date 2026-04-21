import type {
  BackendDelivery,
  BackendPatchPlan,
  BackendInspection
} from './artifactContracts.ts';

function normalizePath(pathValue: string): string {
  return pathValue.replace(/\\/g, '/').replace(/^\/+/, '');
}

function buildSnippetPath(targetFile: string): string {
  const normalized = normalizePath(targetFile)
    .replace(/\//g, '__')
    .replace(/\.go$/i, '.go.snippet.txt');

  return `generated-files/patches/${normalized}`;
}

function defaultPatchPlan(input: {
  delivery: BackendDelivery;
}): BackendPatchPlan {
  const primaryTarget = input.delivery.delivery.primaryTarget;
  const bffs = input.delivery.delivery.suggestedBFFTargets;

  const patchItems = [
    {
      targetFile: `services/${primaryTarget}/internal/httpapi/login_handler.go`,
      operation: 'create-new-file' as const,
      sourceGeneratedFile: `generated-files/services/${primaryTarget}/internal/httpapi/login_handler.go`,
      anchorPattern: null,
      insertPosition: null,
      reason: 'Create login handler in auth-service',
      confidence: 'high' as const
    },
    {
      targetFile: `services/${primaryTarget}/internal/httpapi/two_factor_handler.go`,
      operation: 'create-new-file' as const,
      sourceGeneratedFile: `generated-files/services/${primaryTarget}/internal/httpapi/two_factor_handler.go`,
      anchorPattern: null,
      insertPosition: null,
      reason: 'Create 2FA handler in auth-service',
      confidence: 'high' as const
    },
    {
      targetFile: `services/${primaryTarget}/internal/httpapi/forgot_password_handler.go`,
      operation: 'create-new-file' as const,
      sourceGeneratedFile: `generated-files/services/${primaryTarget}/internal/httpapi/forgot_password_handler.go`,
      anchorPattern: null,
      insertPosition: null,
      reason: 'Create forgot-password handler in auth-service',
      confidence: 'high' as const
    },
    ...bffs.map((bff) => {
      const targetFile =
        bff === 'api-backoffice'
          ? 'services/api-backoffice/internal/server/router.go'
          : `services/${bff}/internal/httpapi/router.go`;

      return {
        targetFile,
        operation: 'insert-into-existing-file' as const,
        sourceGeneratedFile: buildSnippetPath(targetFile),
        anchorPattern: 'router',
        insertPosition: 'file-end' as const,
        reason: `Register new auth routes in ${bff} without replacing router`,
        confidence: 'medium' as const
      };
    }),
    ...bffs.map((bff) => {
      const targetFile =
        bff === 'api-backoffice'
          ? 'services/api-backoffice/internal/httpapi/handlers_auth_ext.go'
          : `services/${bff}/internal/httpapi/handlers_auth_ext.go`;

      return {
        targetFile,
        operation: 'create-new-file' as const,
        sourceGeneratedFile: `generated-files/${targetFile}`,
        anchorPattern: null,
        insertPosition: null,
        reason: `Create auth extension handlers for ${bff}`,
        confidence: 'high' as const
      };
    })
  ];

  return {
    requestId: input.delivery.requestId,
    generatedAt: new Date().toISOString(),
    agent: 'backend-agent',
    primaryTarget,
    patchItems,
    docsUpdates: [
      {
        targetFile: `docs/services/${primaryTarget}.md`,
        operation: 'review-first',
        sourceGeneratedFile: `generated-docs/docs/services/${primaryTarget}.md`,
        reason: 'Update service documentation with new auth flow'
      }
    ],
    contractUpdates: [
      {
        targetFile: 'packages/contracts/auth/v1/login.go',
        operation: 'create-new-file',
        sourceGeneratedFile: 'generated-contracts/packages/contracts/auth/v1/login.go',
        reason: 'Create auth login contracts in shared package'
      },
      {
        targetFile: 'packages/contracts/auth/v1/twofactor.go',
        operation: 'create-new-file',
        sourceGeneratedFile: 'generated-contracts/packages/contracts/auth/v1/twofactor.go',
        reason: 'Create auth 2FA contracts in shared package'
      },
      {
        targetFile: 'packages/contracts/auth/v1/reset.go',
        operation: 'create-new-file',
        sourceGeneratedFile: 'generated-contracts/packages/contracts/auth/v1/reset.go',
        reason: 'Create auth reset contracts in shared package'
      }
    ]
  };
}

export function buildBackendPatchPlan(input: {
  delivery: BackendDelivery;
  inspection: BackendInspection | null;
  workflowPatchPlan: any | null;
}): BackendPatchPlan {
  if (!input.workflowPatchPlan?.patchItems?.length) {
    return defaultPatchPlan(input);
  }

  const primaryTarget = input.delivery.delivery.primaryTarget;

  const patchItems = input.workflowPatchPlan.patchItems.map((item: any) => {
    const normalizedTarget = normalizePath(item.targetFile);

    const sourceGeneratedFile =
      item.operation === 'insert-into-existing-file'
        ? buildSnippetPath(normalizedTarget)
        : `generated-files/${normalizedTarget}`;

    return {
      targetFile: normalizedTarget,
      operation: item.operation,
      sourceGeneratedFile,
      anchorPattern: item.anchorPattern ?? (item.operation === 'insert-into-existing-file' ? 'router' : null),
      insertPosition: item.insertPosition ?? (item.operation === 'insert-into-existing-file' ? 'file-end' : null),
      reason: item.reason ?? 'Workflow-derived backend patch item',
      confidence: item.confidence ?? 'medium'
    };
  });

  return {
    requestId: input.delivery.requestId,
    generatedAt: new Date().toISOString(),
    agent: 'backend-agent',
    primaryTarget,
    patchItems,
    docsUpdates: [
      {
        targetFile: `docs/services/${primaryTarget}.md`,
        operation: 'review-first',
        sourceGeneratedFile: `generated-docs/docs/services/${primaryTarget}.md`,
        reason: 'Update service documentation with workflow-derived auth flow'
      }
    ],
    contractUpdates: [
      {
        targetFile: 'packages/contracts/auth/v1/login.go',
        operation: 'create-new-file',
        sourceGeneratedFile: 'generated-contracts/packages/contracts/auth/v1/login.go',
        reason: 'Create auth login contracts in shared package'
      },
      {
        targetFile: 'packages/contracts/auth/v1/twofactor.go',
        operation: 'create-new-file',
        sourceGeneratedFile: 'generated-contracts/packages/contracts/auth/v1/twofactor.go',
        reason: 'Create auth 2FA contracts in shared package'
      },
      {
        targetFile: 'packages/contracts/auth/v1/reset.go',
        operation: 'create-new-file',
        sourceGeneratedFile: 'generated-contracts/packages/contracts/auth/v1/reset.go',
        reason: 'Create auth reset contracts in shared package'
      }
    ]
  };
}
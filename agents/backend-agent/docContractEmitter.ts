import type { BackendDelivery } from './artifactContracts.ts';

export function buildDocAndContractFiles(input: {
  delivery: BackendDelivery;
}): {
  docFiles: Array<{ relativePath: string; content: string }>;
  contractFiles: Array<{ relativePath: string; content: string }>;
} {
  const target = input.delivery.delivery.primaryTarget;
  const bffs = input.delivery.delivery.suggestedBFFTargets;

  const docFiles = [
    {
      relativePath: `docs/services/${target}.md`,
      content: `# ${target}

## Authentication flow updates
- Login endpoint evolution
- Two-factor verification flow
- Forgot password request flow

## Integration notes
- Use BFFs for external access
- Keep router changes review-first
`
    },
    ...bffs.map((bff) => ({
      relativePath: `docs/services/${bff}.md`,
      content: `# ${bff}

## Auth integration updates
- New auth route registration
- New auth handler extension file
- Keep central router protected and patch by insertion only
`
    }))
  ];

  const contractFiles =
    target === 'auth-service'
      ? [
          {
            relativePath: `packages/contracts/auth/v1/login.go`,
            content: `package authv1

type LoginRequest struct {
\tEmail    string \`json:"email"\`
\tPassword string \`json:"password"\`
}

type LoginResponse struct {
\tRequiresTwoFactor bool   \`json:"requiresTwoFactor"\`
\tStatus            string \`json:"status"\`
}
`
          },
          {
            relativePath: `packages/contracts/auth/v1/twofactor.go`,
            content: `package authv1

type TwoFactorVerifyRequest struct {
\tSessionID string \`json:"sessionId"\`
\tCode      string \`json:"code"\`
}

type TwoFactorVerifyResponse struct {
\tStatus string \`json:"status"\`
\tToken  string \`json:"token,omitempty"\`
}
`
          },
          {
            relativePath: `packages/contracts/auth/v1/reset.go`,
            content: `package authv1

type ForgotPasswordRequest struct {
\tEmail string \`json:"email"\`
}

type ForgotPasswordResponse struct {
\tStatus string \`json:"status"\`
}
`
          }
        ]
      : [];

  return {
    docFiles,
    contractFiles
  };
}
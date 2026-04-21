import fs from 'node:fs';
import path from 'node:path';
import type { EvidenceBundle, FeatureModel } from './artifactContracts.js';

function ensureOutputDir() {
  const dir = path.resolve(process.cwd(), 'output');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function buildFrontPatchPlan(featureModel: FeatureModel, evidence: EvidenceBundle) {
  const templates = evidence.codeEvidence
    .filter((x) => x.path.includes('apps/front-web/src/lib/core/templates/'))
    .map((x) => {
      const m = x.path.match(/templates\/([^/]+)/);
      return m ? m[1] : null;
    })
    .filter(Boolean) as string[];

  const uniqueTemplates = [...new Set(templates)].filter((t) => t !== 'components');

  return {
    patchItems: [
      {
        targetFile: 'apps/front-web/src/routes/(auth)/login/+page.svelte',
        operation: 'create-new-file'
      },
      {
        targetFile: 'apps/front-web/src/lib/components/auth/LoginForm.svelte',
        operation: 'create-new-file'
      },
      {
        targetFile: 'apps/front-web/src/lib/components/auth/TwoFactorForm.svelte',
        operation: 'create-new-file'
      },
      {
        targetFile: 'apps/front-web/src/lib/components/auth/ForgotPasswordForm.svelte',
        operation: 'create-new-file'
      },
      ...uniqueTemplates.slice(0, 6).map((template) => ({
        targetFile: `apps/front-web/src/lib/core/templates/${template}/components/auth/LoginForm.svelte`,
        operation: 'review-first'
      }))
    ]
  };
}

export function buildBackendPatchPlan(featureModel: FeatureModel) {
  const primary = featureModel.primaryService ?? 'auth-service';
  const bffs = featureModel.bffs;

  return {
    primaryTarget: primary,
    patchItems: [
      {
        targetFile: `services/${primary}/internal/httpapi/login_handler.go`,
        operation: 'create-new-file'
      },
      {
        targetFile: `services/${primary}/internal/httpapi/two_factor_handler.go`,
        operation: 'create-new-file'
      },
      {
        targetFile: `services/${primary}/internal/httpapi/forgot_password_handler.go`,
        operation: 'create-new-file'
      },
      ...bffs.map((bff) => ({
        targetFile:
          bff === 'api-backoffice'
            ? 'services/api-backoffice/internal/server/router.go'
            : `services/${bff}/internal/httpapi/router.go`,
        operation: 'insert-into-existing-file'
      }))
    ]
  };
}

export function saveBridgeArtifacts(input: {
  featureModel: FeatureModel;
  evidenceBundle: EvidenceBundle;
  frontPatchPlan: any;
  backendPatchPlan: any;
}) {
  const out = ensureOutputDir();

  const featureModelPath = path.join(out, 'feature-model.latest.json');
  const evidencePath = path.join(out, 'evidence-bundle.latest.json');
  const frontPatchPath = path.join(out, 'front-patch-plan.latest.json');
  const backendPatchPath = path.join(out, 'backend-patch-plan.latest.json');

  fs.writeFileSync(featureModelPath, JSON.stringify(input.featureModel, null, 2), 'utf8');
  fs.writeFileSync(evidencePath, JSON.stringify(input.evidenceBundle, null, 2), 'utf8');
  fs.writeFileSync(frontPatchPath, JSON.stringify(input.frontPatchPlan, null, 2), 'utf8');
  fs.writeFileSync(backendPatchPath, JSON.stringify(input.backendPatchPlan, null, 2), 'utf8');

  return {
    featureModelPath,
    evidencePath,
    frontPatchPath,
    backendPatchPath
  };
}
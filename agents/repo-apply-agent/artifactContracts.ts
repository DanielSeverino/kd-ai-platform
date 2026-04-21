export type RepoPatchItem = {
  sourceAgent: 'backend-agent' | 'front-web-agent' | 'architect-agent';
  sourcePath: string;
  suggestedTargetPath: string;
  action: 'create' | 'update' | 'review-first';
  reason: string;
};

export type DeliveryPack = {
  requestId: string;
  generatedAt: string;
  agent: 'delivery-pack-agent';
  userGoal: string;
  summary: {
    architecturalDecision: string;
    primaryTarget: string;
    backendIncluded: boolean;
    frontendIncluded: boolean;
    keyTargets: string[];
  };
  references: {
    managerRunPath: string;
    architectDecisionPath: string | null;
    backendDeliveryPath: string | null;
    frontendDeliveryPath: string | null;
  };
  repoPatchMap: RepoPatchItem[];
  packageContents: {
    backendFiles: string[];
    frontendFiles: string[];
    docsSuggested: string[];
  };
  confidence: {
    level: 'high' | 'medium' | 'low';
    reasoning: string;
  };
};

export type BackendPatchPlan = {
  requestId: string;
  generatedAt: string;
  agent: 'backend-agent';
  primaryTarget: string;
  patchItems: Array<{
    targetFile: string;
    operation: 'create-new-file' | 'replace-file' | 'insert-into-existing-file' | 'review-first';
    sourceGeneratedFile: string | null;
    anchorPattern: string | null;
    insertPosition: 'before-anchor' | 'after-anchor' | 'replace-anchor' | 'file-end' | null;
    reason: string;
    confidence: 'high' | 'medium' | 'low';
  }>;
  docsUpdates: Array<{
    targetFile: string;
    operation: 'create-new-file' | 'replace-file' | 'insert-into-existing-file' | 'review-first';
    sourceGeneratedFile: string | null;
    reason: string;
  }>;
  contractUpdates: Array<{
    targetFile: string;
    operation: 'create-new-file' | 'replace-file' | 'insert-into-existing-file' | 'review-first';
    sourceGeneratedFile: string | null;
    reason: string;
  }>;
};

export type ApplyResultItem = {
  sourcePath: string | null;
  targetPath: string;
  action:
    | 'create'
    | 'update'
    | 'review-first'
    | 'skipped'
    | 'create-new-file'
    | 'replace-file'
    | 'insert-into-existing-file';
  status: 'applied' | 'skipped' | 'failed';
  reason: string;
};

export type ApplyReport = {
  requestId: string;
  generatedAt: string;
  agent: 'repo-apply-agent';
  repoRoot: string;
  branchName: string;
  basedOnPack: string;
  summary: {
    appliedCount: number;
    skippedCount: number;
    failedCount: number;
  };
  results: ApplyResultItem[];
};
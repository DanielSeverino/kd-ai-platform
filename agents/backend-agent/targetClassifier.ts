import { ArchitectDecision, BackendTargetKind } from './artifactContracts.ts';

export function classifyBackendTarget(decision: ArchitectDecision): {
  kind: BackendTargetKind;
  target: string;
  templateFamily: string;
} {
  const action = decision.decision.action;
  const target = decision.decision.target;

  if (action === 'create-new-service') {
    return {
      kind: 'new-service',
      target,
      templateFamily: 'go-service'
    };
  }

  if (action === 'extend-bff' || target.startsWith('api-')) {
    return {
      kind: 'bff-extension',
      target,
      templateFamily: 'go-bff'
    };
  }

  if (action === 'create-new-module') {
    return {
      kind: 'module-extension',
      target,
      templateFamily: 'go-module'
    };
  }

  if (action === 'evolve-existing-service') {
    return {
      kind: 'service-evolution',
      target,
      templateFamily: target.startsWith('api-') ? 'go-bff' : 'go-service'
    };
  }

  return {
    kind: 'unknown',
    target,
    templateFamily: 'generic-go'
  };
}
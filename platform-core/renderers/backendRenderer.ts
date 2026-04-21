/**
 * Backend rendering is now done via LLM in agents/backend-agent/repoAwareCodeEmitter.ts.
 *
 * This file is kept as a thin utility for cases where a deterministic snippet
 * is needed (e.g. doc templates, contract stubs), not for generating handler code.
 *
 * Do NOT add static Go templates here — the LLM emitter handles code generation
 * with real repo context and produces better results.
 */

/**
 * Gera um stub de documentação para um novo handler.
 * Usado para inicializar o arquivo de docs antes de ser preenchido.
 */
export function renderHandlerDocStub(serviceName: string, handlerName: string): string {
  return `# ${handlerName}

**Service:** ${serviceName}

## Overview
<!-- TODO: describe what this handler does -->

## Endpoint
<!-- TODO: method + path -->

## Request
<!-- TODO: request body schema -->

## Response
<!-- TODO: response body schema -->

## Error codes
<!-- TODO: list expected error codes -->
`;
}

/**
 * Gera um stub de contrato Go para um novo tipo.
 * Usado quando needsContracts=true no feature model.
 */
export function renderContractStub(packageName: string, typeName: string): string {
  return `package ${packageName}

// ${typeName} — generated contract stub, fill in the real fields.
type ${typeName} struct {
}
`;
}

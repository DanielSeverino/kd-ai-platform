/**
 * Geração de contratos Go é feita via LLM em agents/backend-agent/repoAwareCodeEmitter.ts.
 * Este arquivo fornece apenas stubs de contrato para inicializar arquivos de packages/contracts/.
 */

/**
 * Gera um stub de contrato Go com package correto.
 * O conteúdo real (campos, tipos) é preenchido pelo LLM com contexto real.
 */
export function renderGoContract(packageName: string, typeName: string): string {
  return `package ${packageName}

// ${typeName} — contract stub, fields to be filled by backend-agent with real context
type ${typeName}Request struct {
}

type ${typeName}Response struct {
}
`;
}

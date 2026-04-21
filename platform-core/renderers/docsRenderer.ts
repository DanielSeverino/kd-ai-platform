/**
 * Gera stubs de documentação para novos endpoints e serviços.
 * Os stubs são preenchidos pelo backend-agent com informações reais da entrega.
 */
export function renderDocsUpdate(serviceName: string, featureType: string): string {
  return `# ${serviceName} — ${featureType}

## Overview
<!-- Descreva o que foi implementado -->

## Endpoints adicionados
<!-- Liste os novos endpoints com método, path e descrição -->

## Contratos
<!-- Liste os tipos Go adicionados em packages/contracts/ -->

## Considerações de segurança
<!-- Autenticação, autorização, rate limiting -->

## Impacto nos BFFs
<!-- Liste os BFFs que precisam registrar as novas rotas -->
`;
}

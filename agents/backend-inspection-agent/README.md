# Backend Inspection Agent

Inspeciona a estrutura real do backend no repositório BBG antes de qualquer geração de código.

## Objetivo
Detectar:
- estrutura real do serviço alvo
- cmd, internal, handlers, usecases, repositories
- contratos e DTOs
- BFFs impactados
- caminhos corretos para alteração segura

## Pré-requisito
Configurar `.env` com o caminho do repositório local do BBG.

## Executar
```bash
npm install
npm run inspect -- "auth-service api-wl api-backoffice"
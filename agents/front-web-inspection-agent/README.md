# Front-Web Inspection Agent

Inspeciona a estrutura real do `apps/front-web` no repositório BBG antes de qualquer geração de código.

## Objetivo
Detectar:
- grupos de rota existentes
- componentes existentes
- templates de brand
- caminhos corretos para auth/login
- estratégia de geração segura

## Pré-requisito
Configurar `.env` com o caminho do repositório local do BBG.

## Executar
```bash
npm install
npm run inspect -- "login suspenso com 2FA e esqueci a senha"
# GitHub Integration

Esta pasta contém a configuração da integração controlada entre o `kd-ai-platform` e o repositório BBG via GitHub App.

## Objetivo inicial
Nesta fase, a integração é somente de leitura para permitir que a plataforma:
- leia código
- leia documentação
- leia ADRs
- leia pull requests
- leia status de checks

## Credenciais esperadas
- GITHUB_APP_ID
- GITHUB_APP_CLIENT_ID
- GITHUB_INSTALLATION_ID
- GITHUB_PRIVATE_KEY_PATH
- GITHUB_TARGET_OWNER
- GITHUB_TARGET_REPO

## Regras
- nunca commitar chaves privadas
- nunca usar token pessoal para produção da plataforma
- manter o escopo do app mínimo possível
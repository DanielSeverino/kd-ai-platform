# Manager Agent Runbook for Cursor

## Objetivo
Usar o Cursor como operador dos agentes BBG com MCP real.

## Ordem correta
1. Inferir intenção do pedido
2. Rodar repo-inspection
3. Rodar example-finder
4. Rodar patch-orchestrator
5. Consolidar plano
6. Só depois pedir geração/edição

## Prompt ideal do usuário
Exemplo:

"Nossa plataforma está evoluindo e preciso agora criar uma tela de login, com segundo fator, esqueci minha senha e o link para novo cadastro. Use o padrão da nossa base de imagens dos concorrentes ou direto os links dos nossos concorrentes. Com isso eu preciso que siga o figma já desenhado ou desenhe um no figma atual do projeto e crie ou ajuste os componentes. Lembre-se que cada componente no front tem overrides de template. O processo tem que seguir todos os padrões de segurança e performance do projeto."

## Checklist MCP
- repo-inspection.inspect_front_web
- repo-inspection.list_templates
- repo-inspection.inspect_backend_service
- example-finder.find_front_examples
- example-finder.find_template_override_examples
- example-finder.find_backend_examples
- patch-orchestrator.build_front_patch_plan
- patch-orchestrator.build_backend_patch_plan

## Nunca fazer
- substituir router.go inteiro
- criar rota auth paralela se já existir routes/(auth)
- ignorar template-registry
- gerar TODO como resposta final
- criar backend fora da estrutura real do serviço

## Sempre fazer
- usar exemplos reais
- gerar patch plan antes do código
- considerar docs e contracts
- revisar risco de patch
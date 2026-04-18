# MCP

## Objetivo
Documentar a camada de integração da KD AI Platform com ferramentas, contexto e sistemas externos.

## Papel do MCP no projeto
O MCP será utilizado como padrão para expor ferramentas e contexto aos agentes, reduzindo acoplamento direto com integrações ad hoc.

## Servidores MCP planejados

### repo-mcp
Responsável por leitura controlada do monorepo BBG:
- busca de arquivos;
- leitura de arquivos autorizados;
- busca por símbolos e termos;
- consulta de diffs e PRs.

### docs-mcp
Responsável por leitura controlada da documentação do BBG:
- ADRs;
- arquitetura;
- padrões;
- operações;
- prompts institucionais.

### ci-mcp
Responsável por leitura e eventual disparo controlado de processos de CI:
- status de pipeline;
- resultado de testes;
- evidências de execução.

### obs-mcp
Responsável por consulta de observabilidade:
- logs;
- métricas;
- traces;
- health status.

### infra-mcp
Responsável por integração controlada com infraestrutura:
- validações;
- geração de plano;
- leitura de estado;
- sem apply automático no MVP.

## Diretrizes do MVP
No MVP, a camada MCP será priorizada para leitura e consulta de contexto. Escritas e mutações ficarão restritas e sempre revisáveis.

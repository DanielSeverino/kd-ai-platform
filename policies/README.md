# Policies

## Objetivo
Estabelecer as regras mínimas de segurança, governança e aprovação da KD AI Platform.

## Regras fundadoras
- Segredos nunca podem ser colocados em prompts, commits ou documentação pública.
- Toda ação automatizada relevante deve ser auditável.
- Toda alteração deve respeitar escopo delimitado por tarefa.
- Toda mudança em áreas críticas exige revisão humana.
- O agente só pode usar ferramentas previamente autorizadas.

## Áreas críticas do BBG
Consideram-se áreas críticas, especialmente no MVP:
- autenticação e identidade;
- wallet/ledger e pagamentos;
- risco e antifraude;
- infra e ambientes;
- segredos e chaves;
- pipelines e produção.

## Restrições do MVP
- sem deploy automático em produção;
- sem apply automático de terraform;
- sem merge automático em branch protegida;
- sem acesso a segredos brutos;
- sem alteração irrestrita de todo o monorepo.

## Aprovação humana
Devem exigir aprovação humana:
- mudanças de arquitetura;
- mudanças de segurança;
- alterações em caminhos financeiros;
- alterações em autenticação;
- alterações em infraestrutura;
- qualquer promoção para ambiente crítico.

# Repo Apply Agent

Responsável por ler o `latest-pack.json` do delivery-pack-agent e aplicar os arquivos gerados ao repositório local do BBG em uma nova branch.

## Objetivo
- criar branch local
- aplicar arquivos nos caminhos reais do monorepo
- gerar relatório de apply

## Pré-requisitos
- o repositório BBG deve estar clonado localmente
- o caminho do repositório deve estar configurado
- o `delivery-pack-agent` já deve ter gerado `latest-pack.json`

## Executar
```bash
npm install
npm run apply
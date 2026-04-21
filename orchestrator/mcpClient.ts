import path from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

type McpServerName = 'repo-inspection' | 'example-finder' | 'patch-orchestrator';

/**
 * Resolve o comando para iniciar um servidor MCP de forma cross-platform.
 *
 * Usa `npx tsx` via `npx` no PATH — funciona em Windows, macOS e Linux
 * sem hardcodar caminhos de instalação do Node.
 *
 * O root dos servidores MCP é relativo à variável de ambiente KD_AI_PLATFORM_ROOT
 * ou ao diretório pai do cwd (convenção do monorepo kd-ai-platform).
 */
function getServerCommandAndArgs(serverName: McpServerName): {
  command: string;
  args: string[];
} {
  const platformRoot = process.env.KD_AI_PLATFORM_ROOT
    ? path.resolve(process.env.KD_AI_PLATFORM_ROOT)
    : path.resolve(process.cwd(), '..');

  const serverRoot = path.join(platformRoot, 'mcp', 'servers', serverName, 'src', 'index.ts');

  // 'npx' funciona em Windows (npx.cmd resolvido automaticamente pelo shell: false + PATH)
  // Não usar 'cmd /c npx' — isso força shell Windows e quebra em Unix
  return {
    command: 'npx',
    args: ['tsx', serverRoot]
  };
}

export async function callMcpTool(input: {
  serverName: McpServerName;
  toolName: string;
  args: Record<string, unknown>;
}): Promise<unknown> {
  const { command, args } = getServerCommandAndArgs(input.serverName);

  const transport = new StdioClientTransport({
    command,
    args,
    env: {
      ...process.env,
      // Garante que o BBG_REPO_ROOT está disponível nos servers MCP
      BBG_REPO_ROOT: process.env.BBG_REPO_ROOT ?? ''
    }
  });

  const client = new Client({
    name: 'workflow-orchestrator',
    version: '0.1.0'
  });

  try {
    await client.connect(transport);

    const result = await client.callTool({
      name: input.toolName,
      arguments: input.args
    });

    return result;
  } finally {
    await client.close();
  }
}

/**
 * Extrai o texto de um resultado MCP e tenta parsear como JSON.
 * Se não for JSON, retorna o texto puro.
 */
export function safeToolText(result: unknown): unknown {
  if (!result) return result;

  const r = result as { content?: Array<{ type: string; text?: string }> };
  if (Array.isArray(r.content)) {
    const textItem = r.content.find((item) => item.type === 'text');
    if (textItem?.text) {
      try {
        return JSON.parse(textItem.text);
      } catch {
        return textItem.text;
      }
    }
  }

  return result;
}

import 'dotenv/config';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { inspectFrontWeb } from './frontInspection.js';
import { inspectBackendServices } from './backendInspection.js';

const server = new McpServer({
  name: 'repo-inspection',
  version: '0.1.0'
});

function getRepoRoot(inputRepoRoot?: string): string {
  const repoRoot = inputRepoRoot?.trim() || process.env.BBG_REPO_ROOT?.trim();
  if (!repoRoot) {
    throw new Error('BBG_REPO_ROOT is required');
  }
  return repoRoot;
}

server.tool(
  'inspect_front_web',
  {
    repoRoot: z.string().optional(),
    userGoal: z.string().optional()
  },
  async ({ repoRoot, userGoal }) => {
    const result = inspectFrontWeb(getRepoRoot(repoRoot), userGoal);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2)
        }
      ]
    };
  }
);

server.tool(
  'list_templates',
  {
    repoRoot: z.string().optional()
  },
  async ({ repoRoot }) => {
    const result = inspectFrontWeb(getRepoRoot(repoRoot), '');
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              templateRegistry: result.templateRegistry,
              templates: result.templates
            },
            null,
            2
          )
        }
      ]
    };
  }
);

server.tool(
  'inspect_backend_service',
  {
    repoRoot: z.string().optional(),
    primaryService: z.string(),
    secondaryServices: z.array(z.string()).optional()
  },
  async ({ repoRoot, primaryService, secondaryServices }) => {
    const result = inspectBackendServices(
      getRepoRoot(repoRoot),
      primaryService,
      secondaryServices ?? []
    );

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2)
        }
      ]
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
process.stderr.write('repo-inspection MCP server started\n');
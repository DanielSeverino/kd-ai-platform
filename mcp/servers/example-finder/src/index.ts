import 'dotenv/config';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { findFrontExamples } from './frontExamples.js';
import { findBackendExamples } from './backendExamples.js';

const server = new McpServer({
  name: 'example-finder',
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
  'find_front_examples',
  {
    repoRoot: z.string().optional(),
    feature: z.string()
  },
  async ({ repoRoot, feature }) => {
    const result = findFrontExamples(getRepoRoot(repoRoot), feature);
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
    };
  }
);

server.tool(
  'find_backend_examples',
  {
    repoRoot: z.string().optional(),
    primaryService: z.string(),
    bffs: z.array(z.string()).optional(),
    feature: z.string().optional()
  },
  async ({ repoRoot, primaryService, bffs, feature }) => {
    const result = findBackendExamples(
      getRepoRoot(repoRoot),
      primaryService,
      bffs ?? [],
      feature ?? 'auth'
    );
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
    };
  }
);

server.tool(
  'find_template_override_examples',
  {
    repoRoot: z.string().optional(),
    feature: z.string().default('auth')
  },
  async ({ repoRoot, feature }) => {
    const result = findFrontExamples(getRepoRoot(repoRoot), `${feature} template override`);
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
process.stderr.write('example-finder MCP server started\n');
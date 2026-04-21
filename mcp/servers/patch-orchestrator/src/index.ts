import 'dotenv/config';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import {
  buildBackendPatchPlan,
  buildFrontPatchPlan,
  classifyPatchRisk
} from './patchPlan.js';

const server = new McpServer({
  name: 'patch-orchestrator',
  version: '0.1.0'
});

server.tool(
  'build_backend_patch_plan',
  {
    primaryService: z.string(),
    bffs: z.array(z.string()).optional(),
    feature: z.string()
  },
  async ({ primaryService, bffs, feature }) => {
    const result = buildBackendPatchPlan({
      primaryService,
      bffs: bffs ?? [],
      feature
    });

    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
    };
  }
);

server.tool(
  'build_front_patch_plan',
  {
    targetRouteRoot: z.string().nullable().optional(),
    templates: z.array(z.string()).optional(),
    feature: z.string()
  },
  async ({ targetRouteRoot, templates, feature }) => {
    const result = buildFrontPatchPlan({
      targetRouteRoot: targetRouteRoot ?? null,
      templates: templates ?? [],
      feature
    });

    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
    };
  }
);

server.tool(
  'classify_patch_risk',
  {
    targetFile: z.string()
  },
  async ({ targetFile }) => {
    const result = classifyPatchRisk(targetFile);
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
process.stderr.write('patch-orchestrator MCP server started\n');
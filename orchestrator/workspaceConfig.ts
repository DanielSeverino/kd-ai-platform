import path from 'node:path';

export const workspaceConfig = {
  workspaceRoot: process.env.WORKSPACE_ROOT?.trim() || path.resolve(process.cwd(), '..', '..'),
  platformRoot: process.env.KD_AI_PLATFORM_ROOT?.trim() || path.resolve(process.cwd(), '..'),
  bbgRoot: process.env.BBG_REPO_ROOT?.trim() || path.resolve(process.cwd(), '..', '..', 'igaming')
};
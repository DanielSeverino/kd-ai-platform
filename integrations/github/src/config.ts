import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';

function required(name: string): string {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

const privateKeyPath = required('GITHUB_PRIVATE_KEY_PATH');
const resolvedPrivateKeyPath = path.resolve(process.cwd(), privateKeyPath);

if (!fs.existsSync(resolvedPrivateKeyPath)) {
  throw new Error(`GitHub private key file not found: ${resolvedPrivateKeyPath}`);
}

export const githubConfig = {
  appId: required('GITHUB_APP_ID'),
  installationId: Number(required('GITHUB_INSTALLATION_ID')),
  privateKey: fs.readFileSync(resolvedPrivateKeyPath, 'utf8'),
  owner: required('GITHUB_TARGET_OWNER'),
  repo: required('GITHUB_TARGET_REPO'),
  defaultBranch: process.env.GITHUB_TARGET_DEFAULT_BRANCH?.trim() || 'main'
};

if (Number.isNaN(githubConfig.installationId)) {
  throw new Error('GITHUB_INSTALLATION_ID must be a valid number');
}
import { Buffer } from 'node:buffer';
import { getInstallationOctokit } from './githubApp.js';
import { githubConfig } from './config.js';

export type RepoEntry = {
  name: string;
  path: string;
  type: 'file' | 'dir' | 'submodule' | 'symlink';
};

export async function listRepoPath(path: string): Promise<RepoEntry[]> {
  const octokit = await getInstallationOctokit();

  const response = await octokit.request('GET /repos/{owner}/{repo}/contents/{path}', {
    owner: githubConfig.owner,
    repo: githubConfig.repo,
    path
  });

  if (!Array.isArray(response.data)) {
    throw new Error(`Path "${path}" is not a directory`);
  }

  return response.data.map((item) => ({
    name: item.name,
    path: item.path,
    type: (item.type === 'file' || item.type === 'dir' || item.type === 'submodule' || item.type === 'symlink')
      ? item.type
      : 'file'
  }));
}

export async function readRepoFile(path: string): Promise<string> {
  const octokit = await getInstallationOctokit();

  const response = await octokit.request('GET /repos/{owner}/{repo}/contents/{path}', {
    owner: githubConfig.owner,
    repo: githubConfig.repo,
    path
  });

  if (Array.isArray(response.data)) {
    throw new Error(`Path "${path}" is a directory, not a file`);
  }

  if (!response.data.content) {
    throw new Error(`File "${path}" has no inline content available`);
  }

  if (response.data.encoding !== 'base64') {
    throw new Error(`Unsupported encoding for "${path}": ${response.data.encoding}`);
  }

  return Buffer.from(response.data.content, 'base64').toString('utf8');
}

export async function pathExists(path: string): Promise<boolean> {
  try {
    const octokit = await getInstallationOctokit();

    await octokit.request('GET /repos/{owner}/{repo}/contents/{path}', {
      owner: githubConfig.owner,
      repo: githubConfig.repo,
      path
    });

    return true;
  } catch {
    return false;
  }
}
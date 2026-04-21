import { App, Octokit } from 'octokit';
import { githubConfig } from './config.js';

export async function getInstallationOctokit(): Promise<Octokit> {
  const app = new App({
    appId: githubConfig.appId,
    privateKey: githubConfig.privateKey
  });

  return await app.getInstallationOctokit(githubConfig.installationId);
}
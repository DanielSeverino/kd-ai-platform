import { getInstallationOctokit } from './githubApp.js';
import { githubConfig } from './config.js';

async function main(): Promise<void> {
  const octokit = await getInstallationOctokit();

  const repoResponse = await octokit.request('GET /repos/{owner}/{repo}', {
    owner: githubConfig.owner,
    repo: githubConfig.repo
  });

  console.log('\nRepository');
  console.log('----------');
  console.log(`Name: ${repoResponse.data.full_name}`);
  console.log(`Default branch: ${repoResponse.data.default_branch}`);
  console.log(`Private: ${repoResponse.data.private}`);
  console.log(`Visibility: ${repoResponse.data.visibility ?? 'unknown'}`);

  const rootContents = await octokit.request('GET /repos/{owner}/{repo}/contents/{path}', {
    owner: githubConfig.owner,
    repo: githubConfig.repo,
    path: ''
  });

  console.log('\nRoot contents');
  console.log('-------------');

  if (Array.isArray(rootContents.data)) {
    for (const item of rootContents.data) {
      console.log(`${item.type.padEnd(4)}  ${item.name}`);
    }
  } else {
    console.log('Unexpected response: root contents did not return an array');
  }

  const docsContents = await octokit.request('GET /repos/{owner}/{repo}/contents/{path}', {
    owner: githubConfig.owner,
    repo: githubConfig.repo,
    path: 'docs'
  }).catch(() => null);

  console.log('\nDocs contents');
  console.log('------------');

  if (docsContents?.data && Array.isArray(docsContents.data)) {
    for (const item of docsContents.data) {
      console.log(`${item.type.padEnd(4)}  ${item.name}`);
    }
  } else {
    console.log('No /docs folder found or access unavailable.');
  }
}

main().catch((error) => {
  console.error('\nFailed to read repository');
  console.error('-------------------------');
  console.error(error);

  process.exit(1);
});
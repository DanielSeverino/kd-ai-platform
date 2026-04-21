import { pathExists, readRepoFile } from '../githubRepoReader.js';

export async function loadAllDocs(): Promise<Array<{ path: string; content: string }>> {
  const folders = [
    'docs/architecture',
    'docs/services',
    'docs/patterns',
    'docs/decisions',
    'docs/operations'
  ];

  const files: Array<{ path: string; content: string }> = [];

  for (const folder of folders) {
    const exists = await pathExists(folder);
    if (!exists) continue;

    const list = await import('../githubRepoReader.js').then(m => m.listRepoPath(folder));

    for (const item of list) {
      if (item.type !== 'file') continue;
      if (!item.name.endsWith('.md')) continue;

      const content = await readRepoFile(item.path);

      files.push({
        path: item.path,
        content
      });
    }
  }

  return files;
}
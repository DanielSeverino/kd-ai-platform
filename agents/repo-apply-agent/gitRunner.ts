import { spawn } from 'node:child_process';
import fs from 'node:fs';

async function runGitCommand(
  args: string[],
  cwd: string,
  options?: { allowFailure?: boolean }
): Promise<{ success: boolean; code: number | null }> {
  return await new Promise((resolve, reject) => {
    const cmd = process.platform === 'win32' ? 'git.exe' : 'git';

    const child = spawn(cmd, args, {
      cwd,
      stdio: 'inherit',
      shell: false
    });

    child.on('error', reject);

    child.on('exit', (code) => {
      if (code === 0) {
        resolve({ success: true, code });
        return;
      }

      if (options?.allowFailure) {
        resolve({ success: false, code });
        return;
      }

      reject(new Error(`Git command failed: git ${args.join(' ')} (exit code ${code})`));
    });
  });
}

export function ensureRepoExists(repoRoot: string): void {
  if (!fs.existsSync(repoRoot)) {
    throw new Error(`Repo root not found: ${repoRoot}`);
  }

  if (!fs.existsSync(`${repoRoot}/.git`)) {
    throw new Error(`Path is not a git repository: ${repoRoot}`);
  }
}

export async function ensureBranch(repoRoot: string, branchName: string): Promise<'created' | 'switched'> {
  const createResult = await runGitCommand(
    ['checkout', '-b', branchName],
    repoRoot,
    { allowFailure: true }
  );

  if (createResult.success) {
    return 'created';
  }

  const checkoutResult = await runGitCommand(
    ['checkout', branchName],
    repoRoot,
    { allowFailure: true }
  );

  if (checkoutResult.success) {
    return 'switched';
  }

  throw new Error(`Could not create or switch to branch: ${branchName}`);
}
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function envOrDefault(name: string, fallback: string): string {
  return process.env[name]?.trim() || fallback;
}

async function runAgentCommand(cwdPath: string, question: string, agentName: string): Promise<void> {
  if (!fs.existsSync(cwdPath)) {
    throw new Error(`${agentName} path not found: ${cwdPath}`);
  }

  const command = `npm run ask -- "${question.replace(/"/g, '\\"')}"`;

  await new Promise<void>((resolve, reject) => {
    const child = spawn(command, [], {
      cwd: cwdPath,
      stdio: 'inherit',
      shell: true
    });

    child.on('error', reject);

    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`${agentName} exited with code ${code}`));
    });
  });
}

export async function runArchitectAgent(question: string): Promise<void> {
  const agentPath = path.resolve(
    process.cwd(),
    envOrDefault('ARCHITECT_AGENT_PATH', '../architect-agent')
  );

  await runAgentCommand(agentPath, question, 'Architect agent');
}

export async function runBackendAgent(question: string): Promise<void> {
  const agentPath = path.resolve(
    process.cwd(),
    envOrDefault('BACKEND_AGENT_PATH', '../backend-agent')
  );

  await runAgentCommand(agentPath, question, 'Backend agent');
}

export async function runFrontWebAgent(question: string): Promise<void> {
  const agentPath = path.resolve(
    process.cwd(),
    envOrDefault('FRONT_WEB_AGENT_PATH', '../front-web-agent')
  );

  await runAgentCommand(agentPath, question, 'Front-web agent');
}
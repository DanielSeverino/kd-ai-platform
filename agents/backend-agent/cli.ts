import { runBackendAgent } from './backendAgent.ts';

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const question = args.join(' ').trim();

  if (!question) {
    console.error('\nUso: npm run ask -- "sua solicitação backend aqui"\n');
    process.exit(1);
  }

  await runBackendAgent(question);
}

main().catch((error) => {
  console.error('\nFalha ao executar o backend-agent');
  console.error(error);
  process.exit(1);
});
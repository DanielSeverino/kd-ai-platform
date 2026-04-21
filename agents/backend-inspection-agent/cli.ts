import 'dotenv/config';
import { runBackendInspectionAgent } from './backendInspectionAgent.ts';

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const question = args.join(' ').trim();

  if (!question) {
    console.error('\nUso: npm run inspect -- "sua solicitação backend aqui"\n');
    process.exit(1);
  }

  await runBackendInspectionAgent(question);
}

main().catch((error) => {
  console.error('\nFalha ao executar o backend-inspection-agent');
  console.error(error);
  process.exit(1);
});
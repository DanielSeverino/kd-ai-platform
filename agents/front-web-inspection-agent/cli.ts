import 'dotenv/config';
import { runFrontWebInspectionAgent } from './frontWebInspectionAgent.ts';

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const question = args.join(' ').trim();

  if (!question) {
    console.error('\nUso: npm run inspect -- "sua solicitação aqui"\n');
    process.exit(1);
  }

  await runFrontWebInspectionAgent(question);
}

main().catch((error) => {
  console.error('\nFalha ao executar o front-web-inspection-agent');
  console.error(error);
  process.exit(1);
});
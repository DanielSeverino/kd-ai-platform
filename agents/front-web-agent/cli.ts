import { runFrontWebAgent } from './frontWebAgent.ts';

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const question = args.join(' ').trim();

  if (!question) {
    console.error('\nUso: npm run ask -- "sua solicitação front-web aqui"\n');
    process.exit(1);
  }

  await runFrontWebAgent(question);
}

main().catch((error) => {
  console.error('\nFalha ao executar o front-web-agent');
  console.error(error);
  process.exit(1);
});
import { runArchitectAgent } from './architectAgent.ts';

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const question = args.join(' ').trim();

  if (!question) {
    console.error('\nUso: npm run ask -- "sua pergunta aqui"\n');
    process.exit(1);
  }

  await runArchitectAgent(question);
}

main().catch((error) => {
  console.error('\nFalha ao executar o architect-agent via CLI');
  console.error(error);
  process.exit(1);
});
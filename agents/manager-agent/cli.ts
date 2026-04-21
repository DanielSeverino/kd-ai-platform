import { runManagerAgent } from './managerAgent.ts';

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const applyIndex = args.indexOf('--apply');
  const applyToRepo = applyIndex !== -1;
  if (applyIndex !== -1) args.splice(applyIndex, 1);

  const goal = args.join(' ').trim();

  if (!goal) {
    console.error('\nUso: npm run ask -- [--apply] "sua solicitação aqui"\n');
    console.error('Exemplos:');
    console.error('  npm run ask -- "implementar login com 2FA"');
    console.error('  npm run ask -- --apply "adicionar depósito via PIX"\n');
    process.exit(1);
  }

  const result = await runManagerAgent({ goal, applyToRepo });
  if (result.status === 'failed') process.exit(1);
}

main().catch((error) => {
  console.error('\nFalha ao executar o manager-agent');
  console.error(error);
  process.exit(1);
});

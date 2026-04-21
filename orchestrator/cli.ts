import 'dotenv/config';
import { runManagerOrchestrator } from './managerOrchestrator.ts';

const args = process.argv.slice(2);
const applyIndex = args.indexOf('--apply');
const applyToRepo = applyIndex !== -1;
if (applyIndex !== -1) args.splice(applyIndex, 1);

const goal = args.join(' ').trim();

if (!goal) {
  console.error('Uso: npm run run -- [--apply] "objetivo do workflow"');
  console.error('');
  console.error('Exemplos:');
  console.error('  npm run run -- "implementar login com 2FA"');
  console.error('  npm run run -- --apply "adicionar depósito via PIX"');
  console.error('  npm run run -- "criar perfil do player com KYC"');
  console.error('');
  console.error('Sem --apply, os arquivos são gerados em output/ mas NÃO aplicados ao BBG.');
  process.exit(1);
}

runManagerOrchestrator({ goal, applyToRepo }).catch((error) => {
  console.error('\nFalha ao executar o workflow orchestrator');
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

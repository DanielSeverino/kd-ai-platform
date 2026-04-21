import { runArchitectAgent } from './architectAgent.ts';

runArchitectAgent(
  'Como devo implementar um novo serviço de pagamentos no BBG respeitando ledger, idempotência, governança e integração com os BFFs?'
).catch((error) => {
  console.error('\nFalha ao executar o architect-agent');
  console.error(error);
  process.exit(1);
});
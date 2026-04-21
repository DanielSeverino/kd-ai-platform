import { runDeliveryPackAgent } from './deliveryPackAgent.ts';

runDeliveryPackAgent().catch((error) => {
  console.error('\nFalha ao executar o delivery-pack-agent');
  console.error(error);
  process.exit(1);
});

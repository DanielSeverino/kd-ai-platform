import 'dotenv/config';
import { runDesignLayoutAgent } from './designLayoutAgent.ts';

const goal = process.argv.slice(2).join(' ').trim();

runDesignLayoutAgent(goal).catch((error) => {
  console.error(error);
  process.exit(1);
});

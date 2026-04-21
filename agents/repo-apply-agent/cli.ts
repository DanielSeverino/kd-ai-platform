import { runRepoApplyAgent } from './repoApplyAgent.ts';

runRepoApplyAgent().catch((error) => {
  console.error('\nFalha ao executar o repo-apply-agent');
  console.error(error);
  process.exit(1);
});

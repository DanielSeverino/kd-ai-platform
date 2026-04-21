import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { buildWorkflowPlan } from './plannerAgent.ts';

function resolveFeatureModelPath(): string {
  if (process.env.ORCHESTRATOR_OUTPUT_DIR) {
    return path.resolve(process.env.ORCHESTRATOR_OUTPUT_DIR, 'feature-model.latest.json');
  }
  if (process.env.KD_AI_PLATFORM_ROOT) {
    return path.resolve(
      process.env.KD_AI_PLATFORM_ROOT,
      'orchestrator',
      'output',
      'feature-model.latest.json'
    );
  }
  return path.resolve(process.cwd(), '../../orchestrator/output/feature-model.latest.json');
}

const args = process.argv.slice(2);
const applyIndex = args.indexOf('--apply');
const applyToRepo = applyIndex !== -1;
if (applyIndex !== -1) args.splice(applyIndex, 1);

const designIndex = args.findIndex((a) => a.startsWith('--design='));
let designSignal: 'required' | 'skip' | 'auto' = 'auto';
if (designIndex !== -1) {
  const raw = args[designIndex].split('=')[1];
  if (raw === 'required' || raw === 'skip' || raw === 'auto') designSignal = raw;
  args.splice(designIndex, 1);
}

const goal = args.join(' ').trim();

if (!goal) {
  console.error('Uso: npm run plan -- [--apply] [--design=required|skip|auto] "objetivo do workflow"');
  process.exit(1);
}

const featureModelPath = resolveFeatureModelPath();
if (!fs.existsSync(featureModelPath)) {
  console.error(
    `feature-model.latest.json não encontrado em ${featureModelPath}.\n` +
    'Execute o orchestrator antes do planner.'
  );
  process.exit(1);
}

const featureModel = JSON.parse(fs.readFileSync(featureModelPath, 'utf8'));

const plan = buildWorkflowPlan({
  requestId: `req-${new Date().toISOString().replace(/[:.]/g, '-')}`,
  goal,
  featureModel,
  designSignal,
  applyToRepo
});

const outputDir = path.resolve(process.cwd(), 'output');
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(
  path.join(outputDir, 'latest-plan.json'),
  JSON.stringify(plan, null, 2),
  'utf8'
);

console.log(JSON.stringify(plan, null, 2));
console.log('\nPlan saved to:', path.join(outputDir, 'latest-plan.json'));

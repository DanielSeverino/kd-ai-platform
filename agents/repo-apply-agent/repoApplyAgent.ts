import fs from 'node:fs';
import path from 'node:path';
import { applyValidatedItems, previewApply } from './fileApplier.ts';

function readJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
}

function resolvePlatformRoot(): string {
  if (process.env.KD_AI_PLATFORM_ROOT) return path.resolve(process.env.KD_AI_PLATFORM_ROOT);
  return path.resolve(process.cwd(), '../..');
}

export async function runRepoApplyAgent(): Promise<void> {
  console.log('\n=== REPO APPLY AGENT ===\n');

  const repoRoot = process.env.BBG_REPO_ROOT?.trim();
  if (!repoRoot) throw new Error('BBG_REPO_ROOT é obrigatório');

  const platformRoot = resolvePlatformRoot();
  const packPath = path.join(platformRoot, 'agents', 'delivery-pack-agent', 'output', 'latest-pack.json');

  if (!fs.existsSync(packPath)) {
    throw new Error(
      `latest-pack.json não encontrado em ${packPath}.\n` +
      'Execute o delivery-pack-agent antes.'
    );
  }

  const pack = readJson<any>(packPath);

  // Source files são absolutos, relativos ao platform root
  const backendOutputRoot = path.join(platformRoot, 'agents', 'backend-agent', 'output', 'generated-files');
  const frontOutputRoot = path.join(platformRoot, 'agents', 'front-web-agent', 'output', 'generated-files');

  const items = [
    ...(pack.backendArtifacts ?? []).map((p: string) => ({
      sourcePath: path.join(backendOutputRoot, p),
      targetPath: p,
      mode: 'copy' as const
    })),
    ...(pack.frontArtifacts ?? []).map((p: string) => ({
      sourcePath: path.join(frontOutputRoot, p),
      targetPath: p,
      mode: 'copy' as const
    }))
  ];

  if (items.length === 0) {
    console.log('⚠️  Nenhum artefato para aplicar (pack vazio).');
    return;
  }

  const outputDir = path.resolve(process.cwd(), 'output');
  fs.mkdirSync(outputDir, { recursive: true });

  // Preview primeiro
  const preview = previewApply(items);
  fs.writeFileSync(path.join(outputDir, 'latest-preview.json'), JSON.stringify(preview, null, 2), 'utf8');

  const previewOnly = preview.filter((p) => p.previewOnly || p.invalidReason).length;
  console.log(`Preview items: ${preview.length}`);
  console.log(`  → ${preview.length - previewOnly} serão aplicados`);
  console.log(`  → ${previewOnly} ficam review-first (protegidos ou inválidos)`);

  const results = applyValidatedItems(repoRoot, items);
  fs.writeFileSync(path.join(outputDir, 'latest-apply-report.json'), JSON.stringify(results, null, 2), 'utf8');

  const applied = results.filter((r) => r.status === 'applied').length;
  const skipped = results.filter((r) => r.status === 'skipped').length;

  console.log(`\nResultado: ${applied} aplicado(s), ${skipped} pulado(s)\n`);
  console.log(`Report: output/latest-apply-report.json\n`);
}

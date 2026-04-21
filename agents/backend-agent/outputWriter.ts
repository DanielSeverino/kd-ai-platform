import fs from 'node:fs';
import path from 'node:path';

type GeneratedFile = {
  relativePath: string;
  content: string;
};

export function writeGeneratedFiles(
  files: GeneratedFile[],
  baseDirName: string = 'generated-files'
): string[] {
  const outputDir = path.resolve(process.cwd(), 'output', baseDirName);
  fs.mkdirSync(outputDir, { recursive: true });

  const writtenPaths: string[] = [];

  for (const file of files) {
    const fullPath = path.join(outputDir, file.relativePath);
    const dir = path.dirname(fullPath);

    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(fullPath, file.content, 'utf8');

    writtenPaths.push(fullPath);
  }

  return writtenPaths;
}
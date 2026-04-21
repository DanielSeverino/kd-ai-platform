import fs from 'node:fs';
import path from 'node:path';

type SaveAnswerInput = {
  question: string;
  answer: string;
  metadata?: Record<string, unknown>;
};

function safeTimestamp(date: Date): string {
  return date.toISOString().replace(/[:.]/g, '-');
}

export function saveAnswerToFiles(input: SaveAnswerInput): {
  latestPath: string;
  historyPath: string;
} {
  const now = new Date();
  const timestamp = safeTimestamp(now);

  const outputDir = path.resolve(process.cwd(), 'output');
  const historyDir = path.join(outputDir, 'history');

  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(historyDir, { recursive: true });

  const latestPath = path.join(outputDir, 'latest-answer.md');
  const historyPath = path.join(historyDir, `${timestamp}-answer.md`);

  const lines: string[] = [];

  lines.push('# Architect Agent Answer');
  lines.push('');
  lines.push(`- Generated at: \`${now.toISOString()}\``);
  lines.push('');

  if (input.metadata && Object.keys(input.metadata).length > 0) {
    lines.push('## Metadata');
    lines.push('');
    for (const [key, value] of Object.entries(input.metadata)) {
      lines.push(`- ${key}: \`${JSON.stringify(value)}\``);
    }
    lines.push('');
  }

  lines.push('## Question');
  lines.push('');
  lines.push(input.question);
  lines.push('');
  lines.push('## Answer');
  lines.push('');
  lines.push(input.answer);
  lines.push('');

  const content = lines.join('\n');

  fs.writeFileSync(latestPath, content, 'utf8');
  fs.writeFileSync(historyPath, content, 'utf8');

  return {
    latestPath,
    historyPath
  };
}
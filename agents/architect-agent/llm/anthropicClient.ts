import 'dotenv/config';
import Anthropic from '@anthropic-ai/sdk';

function required(name: string): string {
  const value = process.env[name];
  if (!value?.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

const apiKey = required('ANTHROPIC_API_KEY');

export const anthropicConfig = {
  apiKey,
  model: process.env.ANTHROPIC_MODEL?.trim() || 'claude-sonnet-4-20250514',
  maxTokens: Number(process.env.ANTHROPIC_MAX_TOKENS?.trim() || '3000')
};

if (Number.isNaN(anthropicConfig.maxTokens)) {
  throw new Error('ANTHROPIC_MAX_TOKENS must be a valid number');
}

const client = new Anthropic({ apiKey: anthropicConfig.apiKey });

export async function callAnthropic(prompt: string): Promise<string> {
  const response = await client.messages.create({
    model: anthropicConfig.model,
    max_tokens: anthropicConfig.maxTokens,
    messages: [{ role: 'user', content: prompt }]
  });

  return response.content
    .filter((item) => item.type === 'text')
    .map((item) => (item as { type: 'text'; text: string }).text)
    .join('\n')
    .trim();
}

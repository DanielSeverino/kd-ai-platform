import 'dotenv/config';
import { callAnthropic } from './anthropicClient.ts';
import { callOpenAI } from './openaiClient.ts';

const provider = process.env.LLM_PROVIDER || 'anthropic';

export async function callLLM(prompt: string): Promise<string> {
  if (provider === 'anthropic') {
    return callAnthropic(prompt);
  }

  if (provider === 'openai') {
    return callOpenAI(prompt);
  }

  throw new Error(`Unsupported LLM_PROVIDER: ${provider}`);
}
import { JsonObject, LLMClient } from "./types";

/**
 * Cliente LLM base.
 *
 * Esta implementação é propositalmente segura:
 * ela não chama nenhum provedor externo.
 * Você vai plugar aqui sua integração real depois.
 *
 * Para não travar seu desenvolvimento, ela aceita também
 * uma resposta mock via variável de ambiente por estágio:
 *
 * DESIGN_AGENT_MOCK_ANALYZE
 * DESIGN_AGENT_MOCK_STRATEGY
 * DESIGN_AGENT_MOCK_COMPOSE
 * DESIGN_AGENT_MOCK_CRITIC
 */
export class MockableLLMClient implements LLMClient {
  async generateStructuredJson<T extends JsonObject>(params: {
    systemPrompt: string;
    userPrompt: string;
    stageName: string;
  }): Promise<T> {
    const envVar = `DESIGN_AGENT_MOCK_${params.stageName.toUpperCase()}`;
    const mocked = process.env[envVar];

    if (!mocked) {
      throw new Error(
        `No LLM provider configured and no mock response found for stage "${params.stageName}". ` +
          `Set ${envVar} with valid JSON or implement a real LLM client in src/llm.ts.`,
      );
    }

    try {
      return JSON.parse(mocked) as T;
    } catch (error) {
      throw new Error(
        `Invalid JSON in ${envVar}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
import { config } from "../../config/config";
import { MockProvider } from "./mock.provider";
import { OpenAIProvider } from "./openai.provider";
import { LlmProvider, LlmUsage } from "./types";

let provider: LlmProvider | null = null;

export function getLlm(): LlmProvider {
  if (!provider) {
    provider =
      config.llm.provider === "openai"
        ? new OpenAIProvider(config.llm.openaiApiKey!, config.llm.model, config.llm.reasoningEffort)
        : new MockProvider();
  }
  return provider;
}

export function setLlm(p: LlmProvider) {
  provider = p;
}

/** USD cost of one call. Cached input tokens are billed at the discounted rate. */
export function costOf(usage: LlmUsage, pricing = config.llm.pricing): number {
  const uncached = Math.max(0, usage.inputTokens - usage.cachedInputTokens);
  return (
    (uncached * pricing.inputPerMTok +
      usage.cachedInputTokens * pricing.cachedInputPerMTok +
      usage.outputTokens * pricing.outputPerMTok) /
    1_000_000
  );
}

export type { LlmProvider, LlmUsage } from "./types";

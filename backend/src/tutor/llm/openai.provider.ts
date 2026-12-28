import OpenAI from "openai";
import { LlmProvider, LlmRequest, LlmStreamEvent } from "./types";

export class OpenAIProvider implements LlmProvider {
  readonly name = "openai";
  private client: OpenAI;

  constructor(
    apiKey: string,
    readonly model: string,
    private reasoningEffort?: "none" | "minimal" | "low" | "medium" | "high"
  ) {
    // The SDK already retries transient failures; keep it short so users are not left hanging.
    this.client = new OpenAI({ apiKey, maxRetries: 1, timeout: 45_000 });
  }

  async *stream(req: LlmRequest): AsyncIterable<LlmStreamEvent> {
    const stream = await this.client.chat.completions.create(
      {
        model: this.model,
        // Static instructions first so the provider's automatic prefix cache can hit.
        messages: [{ role: "system", content: req.system }, ...req.messages],
        max_completion_tokens: req.maxOutputTokens,
        stream: true,
        stream_options: { include_usage: true },
        ...(this.reasoningEffort ? { reasoning_effort: this.reasoningEffort } : {}),
        ...(req.cacheKey ? { prompt_cache_key: req.cacheKey } : {}),
        ...(req.endUserId ? { safety_identifier: req.endUserId } : {}),
      },
      { signal: req.signal }
    );

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content;
      if (text) yield { type: "text", text };
      if (chunk.usage) {
        yield {
          type: "usage",
          usage: {
            inputTokens: chunk.usage.prompt_tokens,
            cachedInputTokens: chunk.usage.prompt_tokens_details?.cached_tokens ?? 0,
            outputTokens: chunk.usage.completion_tokens,
          },
        };
      }
    }
  }
}

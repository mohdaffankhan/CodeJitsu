export type ChatTurn = { role: "user" | "assistant"; content: string };

export type LlmUsage = {
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
};

export type LlmStreamEvent = { type: "text"; text: string } | { type: "usage"; usage: LlmUsage };

export type LlmRequest = {
  system: string;
  messages: ChatTurn[];
  maxOutputTokens: number;
  /** Stable key so the provider can route requests sharing a prefix to the same prompt cache. */
  cacheKey?: string;
  /** Opaque, hashed end-user id forwarded for provider-side abuse monitoring. */
  endUserId?: string;
  signal?: AbortSignal;
};

/**
 * Provider-agnostic streaming interface. The tutor only depends on this,
 * so swapping OpenAI for another vendor is a one-file change.
 */
export interface LlmProvider {
  readonly name: string;
  readonly model: string;
  stream(req: LlmRequest): AsyncIterable<LlmStreamEvent>;
}

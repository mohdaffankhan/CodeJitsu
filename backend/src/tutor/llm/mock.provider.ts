import { LlmProvider, LlmRequest, LlmStreamEvent } from "./types";

/**
 * Zero-cost deterministic provider for local development, CI and guardrail tests.
 * It echoes the requested action so the whole pipeline (streaming, guards,
 * persistence, quotas) can be exercised without spending API credits.
 *
 * Messages starting with "__MOCK_RAW__" are streamed back verbatim, which lets
 * tests simulate a model that misbehaves (leaks code, the canary, etc.).
 */
export class MockProvider implements LlmProvider {
  readonly name = "mock";
  readonly model = "mock-tutor";

  async *stream(req: LlmRequest): AsyncIterable<LlmStreamEvent> {
    const last = req.messages[req.messages.length - 1]?.content ?? "";
    const raw = last.match(/__MOCK_RAW__([\s\S]*?)(?:<\/student_message>|$)/);
    const reply = raw
      ? raw[1]
      : [
          "**Mock tutor** (set `LLM_PROVIDER=openai` for real answers).",
          "",
          "Here is a nudge: re-read the constraints and think about which data structure gives you O(1) lookups.",
          "What would you need to remember about the elements you have already seen?",
        ].join("\n");

    for (const piece of reply.match(/[\s\S]{1,24}/g) ?? []) {
      if (req.signal?.aborted) return;
      await new Promise((r) => setTimeout(r, 5));
      yield { type: "text", text: piece };
    }
    const inputTokens = Math.ceil((req.system.length + req.messages.reduce((n, m) => n + m.content.length, 0)) / 4);
    yield { type: "usage", usage: { inputTokens, cachedInputTokens: 0, outputTokens: Math.ceil(reply.length / 4) } };
  }
}

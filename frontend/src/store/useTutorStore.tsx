import { create } from "zustand";
import { API_BASE_URL, axiosInstance } from "../lib/axios";
import type { TutorAction, TutorMessage, TutorStatus } from "../lib/types";

type AskInput = {
  problemId: string;
  action: TutorAction;
  message?: string;
  code?: string;
  language?: string;
};

type TutorStore = {
  problemId: string | null;
  messages: TutorMessage[];
  status: TutorStatus | null;
  isStreaming: boolean;
  controller: AbortController | null;

  load: (problemId: string) => Promise<void>;
  refreshStatus: () => Promise<void>;
  ask: (input: AskInput) => Promise<void>;
  stop: () => void;
};

const localId = () => `local-${Math.random().toString(36).slice(2)}`;

const ACTION_LABELS: Record<TutorAction, string> = {
  HINT: "Give me a hint",
  DEBUG: "Why is my code failing?",
  EXPLAIN_PROBLEM: "Explain the problem",
  CONCEPT: "Teach me the concept",
  REVIEW: "Review my approach",
  SOLUTION: "Walk me through the solution",
  CHAT: "",
};
export { ACTION_LABELS };

/** Parses a text/event-stream body into {event, data} records. */
async function* readSse(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let sep: number;
    while ((sep = buffer.indexOf("\n\n")) >= 0) {
      const frame = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);
      let event = "message";
      let data = "";
      for (const line of frame.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) data += line.slice(5).trim();
      }
      if (data) yield { event, data: JSON.parse(data) };
    }
  }
}

export const useTutorStore = create<TutorStore>((set, get) => ({
  problemId: null,
  messages: [],
  status: null,
  isStreaming: false,
  controller: null,

  load: async (problemId) => {
    get().controller?.abort();
    set({ problemId, messages: [], status: null, isStreaming: false, controller: null });
    try {
      const [history, status] = await Promise.all([
        axiosInstance.get(`/tutor/${problemId}/history`),
        axiosInstance.get(`/tutor/${problemId}/status`),
      ]);
      if (get().problemId !== problemId) return;
      set({ messages: history.data.data as TutorMessage[], status: status.data.data as TutorStatus });
    } catch {
      /* the panel shows an empty state; errors surface on first ask */
    }
  },

  refreshStatus: async () => {
    const { problemId } = get();
    if (!problemId) return;
    try {
      const res = await axiosInstance.get(`/tutor/${problemId}/status`);
      set({ status: res.data.data as TutorStatus });
    } catch {
      /* ignore */
    }
  },

  stop: () => {
    get().controller?.abort();
    set({ isStreaming: false, controller: null });
  },

  ask: async ({ problemId, action, message, code, language }) => {
    if (get().isStreaming) return;
    const controller = new AbortController();
    const userMsg: TutorMessage = { id: localId(), role: "USER", action, content: message?.trim() || ACTION_LABELS[action] };
    const replyId = localId();
    set((s) => ({
      isStreaming: true,
      controller,
      messages: [...s.messages, userMsg, { id: replyId, role: "ASSISTANT", action, content: "", streaming: true }],
    }));

    const patchReply = (patch: Partial<TutorMessage> | ((m: TutorMessage) => Partial<TutorMessage>)) =>
      set((s) => ({
        messages: s.messages.map((m) => (m.id === replyId ? { ...m, ...(typeof patch === "function" ? patch(m) : patch) } : m)),
      }));

    try {
      const res = await fetch(`${API_BASE_URL}/tutor/${problemId}/chat`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, message, code, language }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({}));
        patchReply({ content: err.message ?? "The tutor is unavailable right now.", variant: "error", streaming: false });
        return;
      }

      for await (const { event, data } of readSse(res.body)) {
        switch (event) {
          case "meta":
            patchReply({ hintLevel: data.hintLevel });
            break;
          case "delta":
            patchReply((m) => ({ content: m.content + data.text }));
            break;
          case "blocked":
            // Replace whatever streamed so far: the guard decided it must not be shown.
            patchReply({ content: data.message, variant: "blocked", blocked: true });
            break;
          case "notice":
            patchReply({ content: data.message, variant: "notice" });
            break;
          case "error":
            patchReply({ content: data.message, variant: "error" });
            break;
          case "done":
            if (data.messageId) patchReply({ id: data.messageId });
            break;
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        patchReply({ content: "Connection lost. Please try again.", variant: "error" });
      }
    } finally {
      set((s) => ({
        isStreaming: false,
        controller: null,
        messages: s.messages.map((m) => (m.streaming ? { ...m, streaming: false } : m)),
      }));
      get().refreshStatus();
    }
  },
}));

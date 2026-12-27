import { useEffect, useRef, useState } from "react";
import { BookOpen, Bot, Bug, Brain, Info, Lightbulb, Lock, ScanSearch, Send, ShieldAlert, Square, X } from "lucide-react";
import { ACTION_LABELS, useTutorStore } from "../../store/useTutorStore";
import type { TutorAction, TutorMessage } from "../../lib/types";
import { Markdown } from "./Markdown";
import { cn } from "../../lib/cn";

const QUICK_ACTIONS: { action: TutorAction; icon: typeof Lightbulb }[] = [
  { action: "HINT", icon: Lightbulb },
  { action: "DEBUG", icon: Bug },
  { action: "EXPLAIN_PROBLEM", icon: BookOpen },
  { action: "CONCEPT", icon: Brain },
  { action: "REVIEW", icon: ScanSearch },
  { action: "SOLUTION", icon: Lock },
];
const MAX_CHARS = 1000;
const LEVELS = ["Nudge", "Concept", "Approach", "Pseudocode"];

function Bubble({ message }: { message: TutorMessage }) {
  if (message.role === "USER") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-ember-500/15 px-3.5 py-2 text-sm whitespace-pre-wrap text-ink-100 ring-1 ring-ember-500/25">
          {message.content}
        </div>
      </div>
    );
  }
  const blocked = message.variant === "blocked" || message.blocked;
  return (
    <div className="flex gap-2.5">
      <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-ink-750 ring-1 ring-ink-600"><Bot className="h-3.5 w-3.5 text-ember-400" /></div>
      <div className="min-w-0 flex-1">
        <div className={cn("rounded-2xl rounded-tl-sm border px-3.5 py-2.5",
          blocked ? "border-medium/30 bg-medium/5" : message.variant === "error" ? "border-hard/30 bg-hard/5" : message.variant === "notice" ? "border-info/30 bg-info/5" : "border-ink-700 bg-ink-800/70")}>
          {blocked && <p className="mb-1 flex items-center gap-1 text-xs font-semibold text-medium"><ShieldAlert className="h-3.5 w-3.5" /> Guardrail</p>}
          {message.content ? (
            <Markdown className="text-[13.5px] [&_p]:my-1.5">{message.content}</Markdown>
          ) : (
            <span className="flex gap-1 py-1.5">
              {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink-400" style={{ animationDelay: `${i * 150}ms` }} />)}
            </span>
          )}
          {message.streaming && message.content && <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-blink bg-ember-500 align-middle" />}
        </div>
        {message.hintLevel && message.action === "HINT" && (
          <p className="mt-1 ml-1 text-[11px] text-ink-500">Hint level {message.hintLevel}: {LEVELS[message.hintLevel - 1]}</p>
        )}
      </div>
    </div>
  );
}

export function TutorPanel({ problemId, getCode, language, onClose }: { problemId: string; getCode: () => string; language: string; onClose: () => void }) {
  const { messages, status, isStreaming, load, ask, stop } = useTutorStore();
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => { void load(problemId); }, [problemId, load]);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }); }, [messages]);

  const send = (action: TutorAction, message?: string) => {
    void ask({ problemId, action, message, code: getCode(), language });
    setDraft("");
  };

  const disabledReason = status?.cooldownSec
    ? `Paused for ${Math.ceil(status.cooldownSec / 60)} min after repeated misuse`
    : status?.budgetExhausted
      ? "The sensei is resting until tomorrow"
      : status && status.remainingToday <= 0
        ? "Daily question limit reached"
        : null;

  return (
    <div className="flex h-full flex-col bg-ink-850">
      <div className="flex h-12 shrink-0 items-center gap-3 border-b border-ink-700/70 px-4">
        <div className="grid h-7 w-7 place-items-center rounded-lg bg-ember-500/15 ring-1 ring-ember-500/30"><Bot className="h-4 w-4 text-ember-400" /></div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight">AI Sensei</p>
          <p className="truncate text-[11px] text-ink-400">Guides you to the answer, never hands it over</p>
        </div>
        {status?.provider === "mock" && <span className="chip border-medium/30 text-medium">mock</span>}
        <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close tutor"><X className="h-4 w-4" /></button>
      </div>

      {status && (
        <div className="flex items-center gap-4 border-b border-ink-700/70 px-4 py-2.5 text-[11px] text-ink-400">
          <span className="flex items-center gap-2" title="Hint depth grows as you make attempts">
            Hint depth
            <span className="flex gap-1">
              {[1, 2, 3, 4].map((l) => <span key={l} className={cn("h-1.5 w-4 rounded-full", l <= status.hintLevel ? "bg-ember-500" : "bg-ink-600")} />)}
            </span>
            <span className="text-ink-300">{LEVELS[status.hintLevel - 1]}</span>
          </span>
          <span className="ml-auto tabular-nums">{status.remainingToday} left today</span>
        </div>
      )}

      <div ref={listRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <div className="mx-auto mt-8 max-w-xs text-center">
            <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl bg-ink-800 ring-1 ring-ink-600"><Bot className="h-5 w-5 text-ember-400" /></div>
            <p className="text-sm font-medium">Stuck? Start with a hint.</p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-400">
              I can explain the problem, debug a failing test, or teach the underlying idea. I won't write your solution until you've earned the walkthrough.
            </p>
          </div>
        )}
        {messages.map((m) => <Bubble key={m.id} message={m} />)}
      </div>

      <div className="border-t border-ink-700/70 px-3 pt-3">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_ACTIONS.map(({ action, icon: Icon }) => {
            const locked = action === "SOLUTION" && status !== null && !status.solutionUnlocked;
            const title = locked ? `Unlocks after you solve it or ${status!.solutionUnlockAfter} failed submissions (${status!.failedSubmissions}/${status!.solutionUnlockAfter})` : undefined;
            return (
              <button key={action} title={title} onClick={() => send(action)} disabled={isStreaming || Boolean(disabledReason) || locked}
                className="inline-flex h-7 items-center gap-1.5 rounded-full border border-ink-600 bg-ink-800 px-2.5 text-xs text-ink-200 transition-colors hover:border-ember-500/40 hover:text-ink-100 disabled:opacity-45">
                <Icon className={cn("h-3.5 w-3.5", action === "SOLUTION" && !locked ? "text-easy" : "text-ink-400")} />
                {ACTION_LABELS[action]}
              </button>
            );
          })}
        </div>
      </div>

      <form className="p-3" onSubmit={(e) => { e.preventDefault(); if (draft.trim() && !isStreaming) send("CHAT", draft.trim()); }}>
        <div className="flex items-end gap-2 rounded-xl border border-ink-600 bg-ink-900 p-1.5 focus-within:border-ember-500/60">
          <textarea
            className="max-h-32 min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-ink-100 placeholder:text-ink-500 focus:outline-none"
            rows={1}
            maxLength={MAX_CHARS}
            placeholder={disabledReason ?? "Ask about this problem…"}
            value={draft}
            disabled={Boolean(disabledReason)}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (draft.trim() && !isStreaming) send("CHAT", draft.trim());
              }
            }}
          />
          {isStreaming ? (
            <button type="button" className="btn btn-secondary btn-icon" onClick={stop} aria-label="Stop"><Square className="h-3.5 w-3.5" /></button>
          ) : (
            <button type="submit" className="btn btn-primary btn-icon" disabled={!draft.trim() || Boolean(disabledReason)} aria-label="Send"><Send className="h-3.5 w-3.5" /></button>
          )}
        </div>
        <div className="mt-1.5 flex justify-between px-1 text-[11px] text-ink-500">
          <span className="flex items-center gap-1"><Info className="h-3 w-3" /> Your editor code is shared with the tutor.</span>
          <span className="tabular-nums">{draft.length}/{MAX_CHARS}</span>
        </div>
      </form>
    </div>
  );
}

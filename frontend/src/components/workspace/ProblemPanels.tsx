import { useState } from "react";
import { CheckCircle2, ChevronDown, Lightbulb, Lock, Users } from "lucide-react";
import type { ProblemDetail } from "../../lib/types";
import { titleCase } from "../../lib/format";
import { DifficultyBadge } from "../ui";
import { Markdown } from "./Markdown";
import { cn } from "../../lib/cn";

function ExampleBlock({ index, example }: { index: number; example: ProblemDetail["examples"][number] }) {
  return (
    <div className="mt-4">
      <p className="mb-2 text-sm font-semibold text-ink-100">Example {index + 1}</p>
      <div className="space-y-2 rounded-xl border-l-2 border-ink-600 bg-ink-900/60 py-3 pr-3 pl-4 font-mono text-[13px] leading-relaxed">
        <div><span className="font-sans font-medium text-ink-400">Input </span><span className="whitespace-pre-wrap text-ink-100">{example.input}</span></div>
        <div><span className="font-sans font-medium text-ink-400">Output </span><span className="text-ink-100">{example.output}</span></div>
        {example.explanation && (
          <div className="font-sans text-[13.5px] text-ink-300"><span className="font-medium text-ink-400">Explanation </span>{example.explanation}</div>
        )}
      </div>
    </div>
  );
}

export function Hints({ hints }: { hints: string[] }) {
  const [shown, setShown] = useState(0);
  if (!hints.length) return null;
  return (
    <div className="mt-8 space-y-2">
      {hints.map((h, i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-ink-700 bg-ink-900/40">
          <button className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-ink-200 hover:bg-ink-800 disabled:opacity-50"
            onClick={() => i === shown && setShown(shown + 1)} disabled={i > shown} aria-expanded={i < shown}>
            <Lightbulb className={cn("h-4 w-4", i < shown ? "text-medium" : "text-ink-500")} />
            Hint {i + 1}
            {i > shown && <span className="ml-1 text-xs text-ink-500">(open hint {i} first)</span>}
            <ChevronDown className={cn("ml-auto h-4 w-4 text-ink-500 transition-transform", i < shown && "rotate-180")} />
          </button>
          {i < shown && <div className="animate-fade-in border-t border-ink-700 px-4 py-3 text-sm text-ink-300">{h}</div>}
        </div>
      ))}
    </div>
  );
}

export function DescriptionPanel({ problem }: { problem: ProblemDetail }) {
  return (
    <div className="px-5 py-5">
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight">
          {problem.title}
        </h1>
        {problem.progress.solved && (
          <span className="chip shrink-0 border-easy/30 bg-easy/10 text-easy"><CheckCircle2 className="h-3.5 w-3.5" /> Solved</span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <DifficultyBadge difficulty={problem.difficulty} />
        {problem.tags.map((t) => <span key={t} className="chip">{titleCase(t)}</span>)}
        <span className="ml-auto flex items-center gap-1.5 text-xs text-ink-400">
          <Users className="h-3.5 w-3.5" />
          {problem.stats.acceptanceRate === null ? "No submissions yet" : `${problem.stats.acceptanceRate}% acceptance · ${problem.stats.submissions} submissions`}
        </span>
      </div>

      <Markdown className="mt-5">{problem.description}</Markdown>

      {problem.examples.map((ex, i) => <ExampleBlock key={i} index={i} example={ex} />)}

      {problem.constraints.length > 0 && (
        <div className="mt-6">
          <p className="mb-2 text-sm font-semibold">Constraints</p>
          <ul className="list-disc space-y-1 pl-5 text-[13px] text-ink-300 marker:text-ink-500">
            {problem.constraints.map((c) => <li key={c}><code className="font-mono">{c}</code></li>)}
          </ul>
        </div>
      )}

      <Hints hints={problem.hints} />
    </div>
  );
}

export function EditorialPanel({ problem, onOpenTutor }: { problem: Pick<ProblemDetail, "hasEditorial" | "editorial" | "progress">; onOpenTutor: () => void }) {
  if (!problem.hasEditorial) {
    return <p className="p-6 text-sm text-ink-400">No editorial has been written for this problem yet.</p>;
  }
  if (!problem.editorial) {
    const left = problem.progress.attemptsUntilUnlock;
    return (
      <div className="flex flex-col items-center px-6 py-16 text-center">
        <div className="grid h-12 w-12 place-items-center rounded-xl border border-ink-600 bg-ink-800"><Lock className="h-5 w-5 text-ink-300" /></div>
        <h3 className="mt-4 text-base font-semibold">The editorial is locked</h3>
        <p className="mt-2 max-w-sm text-sm text-ink-400">
          It unlocks when you solve the problem, or after {left} more submission{left === 1 ? "" : "s"}. Reading the answer too early is
          the fastest way to forget it.
        </p>
        <button className="btn btn-secondary mt-5" onClick={onOpenTutor}><Lightbulb className="h-4 w-4" /> Ask the sensei for a hint instead</button>
      </div>
    );
  }
  return (
    <div className="px-5 py-5">
      <Markdown>{problem.editorial}</Markdown>
    </div>
  );
}

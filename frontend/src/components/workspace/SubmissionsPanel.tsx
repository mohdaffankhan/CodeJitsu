import { useState } from "react";
import { ArrowLeft, Clock, Cpu, History } from "lucide-react";
import { api } from "../../lib/api";
import { useAsync } from "../../lib/useAsync";
import { languageLabel, timeAgo, VERDICT_LABEL } from "../../lib/format";
import type { Language, Submission } from "../../lib/types";
import { useWorkspace } from "../../store/useWorkspaceStore";
import { EmptyState, ErrorState, PageLoader } from "../ui";
import { cn } from "../../lib/cn";

export function SubmissionsPanel({ problemId }: { problemId: string }) {
  const version = useWorkspace((s) => s.submissionsVersion);
  const { data, error, loading, reload } = useAsync(() => api.submissionsFor(problemId), [problemId, version]);
  const [open, setOpen] = useState<Submission | null>(null);
  const { setLanguage, setCode } = useWorkspace();

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading && !data) return <PageLoader label="Loading submissions" />;
  if (!data?.length) return <EmptyState icon={<History className="h-5 w-5" />} title="No submissions yet">Submit a solution to see it here.</EmptyState>;

  if (open) {
    const passed = open.results?.filter((r) => r.passed).length ?? 0;
    return (
      <div className="p-5">
        <button className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-400 hover:text-ink-100" onClick={() => setOpen(null)}><ArrowLeft className="h-4 w-4" /> All submissions</button>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className={cn("text-lg font-semibold", open.status === "ACCEPTED" ? "text-easy" : "text-hard")}>{VERDICT_LABEL[open.status]}</span>
          <span className="text-sm text-ink-400">{passed}/{open.results?.length ?? 0} tests</span>
          <span className="text-sm text-ink-400">{languageLabel(open.languageName)} · {timeAgo(open.submittedAt)}</span>
        </div>
        <div className="mt-4 flex gap-3">
          <div className="card flex-1 px-4 py-3"><p className="eyebrow flex items-center gap-1"><Clock className="h-3 w-3" /> Runtime</p><p className="mt-1 font-semibold">{open.runtimeMs ?? "–"} ms</p></div>
          <div className="card flex-1 px-4 py-3"><p className="eyebrow flex items-center gap-1"><Cpu className="h-3 w-3" /> Memory</p><p className="mt-1 font-semibold">{open.memoryKb ? (open.memoryKb / 1024).toFixed(1) : "–"} MB</p></div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm font-medium">Code</p>
          {open.sourceCode && (
            <button className="btn btn-secondary btn-sm" onClick={() => { setLanguage(open.languageName as Language); setCode(open.sourceCode!); }}>Load into editor</button>
          )}
        </div>
        <pre className="mt-2 max-h-[50vh] overflow-auto rounded-xl border border-ink-700 bg-ink-950 p-4 font-mono text-[12.5px] leading-relaxed text-ink-200">{open.sourceCode}</pre>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-ink-700/60">
      {data.map((s) => (
        <li key={s.id}>
          <button onClick={() => setOpen(s)} className="grid w-full grid-cols-[1fr_auto_auto] items-center gap-4 px-5 py-3 text-left hover:bg-ink-800">
            <span>
              <span className={cn("block text-sm font-medium", s.status === "ACCEPTED" ? "text-easy" : "text-hard")}>{VERDICT_LABEL[s.status]}</span>
              <span className="text-xs text-ink-500">{timeAgo(s.submittedAt)}</span>
            </span>
            <span className="chip">{languageLabel(s.languageName)}</span>
            <span className="w-24 text-right text-xs text-ink-400 tabular-nums">{s.runtimeMs != null ? `${s.runtimeMs} ms` : "–"}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

import { useState } from "react";
import { CheckCircle2, CircleAlert, Clock, Database, Gauge, History, ListOrdered, Network, ShieldCheck, Table2, XCircle } from "lucide-react";
import type { TableInfo } from "@sql-shared/runner";
import type { ResultSet } from "@sql-shared/compare";
import { api } from "../../lib/api";
import { useAsync } from "../../lib/useAsync";
import { cn } from "../../lib/cn";
import { timeAgo, VERDICT_LABEL } from "../../lib/format";
import type { SqlJudgeResult, SqlProblem, Submission } from "../../lib/types";
import { useSqlWorkspace } from "../../store/useSqlStore";
import { DifficultyBadge, ErrorState, PageLoader, Spinner, Tabs } from "../ui";
import { Markdown } from "../workspace/Markdown";
import { Hints } from "../workspace/ProblemPanels";
import { ResultGrid, rowCount } from "./ResultGrid";
import { DiffView } from "./DiffView";
import { SchemaBrowser } from "./SchemaBrowser";
import { ErDiagram } from "./ErDiagram";
import { PlanView } from "./PlanView";

const isMac = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);
export const MOD = isMac ? "⌘" : "Ctrl";

/** Name of the table a mutation check reads, for labels ("orders after your statements"). */
const checkTable = (check: string) => /\bfrom\s+([a-z_][a-z0-9_]*)/i.exec(check)?.[1] ?? "table";

// ── Description ──────────────────────────────────────────────────────────────

export function SqlDescription({ problem }: { problem: SqlProblem }) {
  const spec = problem.sql;
  const expected = spec.mode === "query" ? spec.sample.expected.output : spec.sample.expected.checks?.[0];
  return (
    <div className="px-5 py-5">
      <p className="eyebrow mb-2">
        {spec.track === "lesson" ? "Lesson" : "Challenge"} · {spec.chapter}
      </p>
      <div className="flex items-start gap-3">
        <h1 className="text-xl font-semibold tracking-tight text-ink-100">{problem.title}</h1>
        {problem.progress.solved && (
          <span className="mt-1 inline-flex shrink-0 items-center gap-1 text-xs font-medium text-easy">
            <CheckCircle2 className="h-3.5 w-3.5" /> Solved
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <DifficultyBadge difficulty={problem.difficulty} />
        {problem.tags.map((t) => (
          <span key={t} className="chip">{t}</span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-400">
        <span className="inline-flex items-center gap-1.5"><Database className="h-3.5 w-3.5" />{spec.mode === "query" ? "Write one query" : "Change the data"}</span>
        <span className="inline-flex items-center gap-1.5"><ListOrdered className="h-3.5 w-3.5" />{spec.ordered ? "Row order matters" : "Any row order"}</span>
        <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" />Graded on the sample + {spec.hiddenDatasets} hidden datasets</span>
        {problem.stats.acceptanceRate !== null && <span>{problem.stats.acceptanceRate}% acceptance</span>}
      </div>

      <Markdown className="mt-5">{problem.description}</Markdown>

      {expected && (
        <div className="mt-6">
          <p className="mb-2 text-sm font-semibold text-ink-100">
            {spec.mode === "query" ? "Expected result on the sample data" : `Expected ${checkTable(spec.checks[0])} after your statements`}
            <span className="ml-2 text-xs font-normal text-ink-400">{rowCount(expected.rows.length)}</span>
          </p>
          <ResultGrid result={expected} maxHeight="18rem" />
        </div>
      )}
      <div className="mt-6">
        <Hints hints={problem.hints} />
      </div>
    </div>
  );
}

// ── Schema ───────────────────────────────────────────────────────────────────

export function SqlSchemaPanel({ tables, onPreview }: { tables: TableInfo[]; onPreview?: (table: string) => void }) {
  const [view, setView] = useState<"tables" | "diagram">("tables");
  if (!tables.length)
    return (
      <div className="grid h-40 place-items-center text-sm text-ink-400">
        <span className="inline-flex items-center gap-2"><Spinner className="h-4 w-4" /> Loading schema…</span>
      </div>
    );
  return (
    <div className="px-4 py-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <Tabs
          value={view}
          onChange={setView}
          tabs={[
            { id: "tables", label: "Tables", icon: <Table2 className="h-3.5 w-3.5" /> },
            { id: "diagram", label: "Diagram", icon: <Network className="h-3.5 w-3.5" /> },
          ]}
        />
        <span className="text-xs text-ink-500">{tables.length} tables · sample data</span>
      </div>
      {view === "tables" ? <SchemaBrowser tables={tables} onPreview={onPreview} /> : <ErDiagram tables={tables} />}
    </div>
  );
}

// ── Results (bottom panel) ───────────────────────────────────────────────────

const VERDICT_TONE: Record<SqlJudgeResult["status"], string> = {
  ACCEPTED: "text-easy",
  WRONG_ANSWER: "text-hard",
  RUNTIME_ERROR: "text-hard",
  COMPILE_ERROR: "text-medium",
  TIME_LIMIT_EXCEEDED: "text-medium",
};

function DatasetStrip({ result, total }: { result: SqlJudgeResult; total: number }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {Array.from({ length: total }, (_, i) => {
        const d = result.datasets.find((x) => x.index === i);
        const label = i === 0 ? "Sample" : `Hidden ${i}`;
        return (
          <span
            key={i}
            title={d?.message}
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11.5px] font-medium ring-1",
              !d && "text-ink-500 ring-ink-700",
              d?.passed && "bg-easy/10 text-easy ring-easy/30",
              d && !d.passed && "bg-hard/10 text-hard ring-hard/30"
            )}
          >
            {d ? d.passed ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" /> : null}
            {label}
            {d?.ms !== undefined && <span className="font-normal opacity-70">{d.ms} ms</span>}
          </span>
        );
      })}
    </div>
  );
}

function ErrorBox({ message, line }: { message: string; line?: number }) {
  return (
    <pre className="overflow-x-auto rounded-lg border border-hard/30 bg-hard/5 px-3 py-2.5 font-mono text-[12.5px] whitespace-pre-wrap text-hard">
      {line ? `Line ${line}: ` : ""}
      {message}
    </pre>
  );
}

function MutationSummary({ statements }: { statements: { command: string; affected: number }[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {statements.map((s, i) => (
        <span key={i} className="chip font-mono">
          {s.command} · {s.affected} row{s.affected === 1 ? "" : "s"}
        </span>
      ))}
    </div>
  );
}

function OutputTables({ problem, output, checks }: { problem: SqlProblem; output: ResultSet | null; checks: ResultSet[] }) {
  const spec = problem.sql;
  if (spec.mode === "query") return output ? <ResultGrid result={output} /> : null;
  return (
    <div className="space-y-3">
      {output && (
        <div>
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-ink-300 uppercase">Returned by your last statement</p>
          <ResultGrid result={output} maxHeight="14rem" />
        </div>
      )}
      {checks.map((c, i) => (
        <div key={i}>
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-ink-300 uppercase">
            {checkTable(spec.checks[i])} after your statements · {rowCount(c.rows.length)}
          </p>
          <ResultGrid result={c} maxHeight="18rem" />
        </div>
      ))}
    </div>
  );
}

export function SqlResultsPanel({ onLoad }: { onLoad: (sql: string) => void }) {
  const s = useSqlWorkspace();
  const p = s.problem;
  if (!p) return null;
  const spec = p.sql;
  const totalDatasets = spec.hiddenDatasets + 1;

  const diffPair = s.submit?.sampleDiff
    ? { expected: s.submit.sampleDiff.expected, actual: s.submit.sampleDiff.actual }
    : s.run?.grade.expected
      ? { expected: s.run.grade.expected, actual: s.run.grade.actual ?? null }
      : null;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-ink-700/70 px-2 py-1.5">
        <Tabs
          value={s.tab}
          onChange={s.setTab}
          tabs={[
            { id: "result", label: "Result", icon: <Table2 className="h-3.5 w-3.5" /> },
            { id: "diff", label: "Diff", icon: <CircleAlert className="h-3.5 w-3.5" />, disabled: !diffPair },
            { id: "plan", label: "Query plan", icon: <Gauge className="h-3.5 w-3.5" /> },
            { id: "history", label: "History", icon: <History className="h-3.5 w-3.5" /> },
          ]}
        />
        {s.run && !s.submit && s.run.outcome.ok && (
          <span className="ml-auto inline-flex items-center gap-1 text-xs text-ink-400">
            <Clock className="h-3 w-3" /> {s.run.outcome.ms} ms · in your browser
          </span>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {s.tab === "result" && <ResultTab onShowDiff={() => s.setTab("diff")} totalDatasets={totalDatasets} />}
        {s.tab === "diff" &&
          (diffPair ? (
            <DiffView expected={diffPair.expected} actual={diffPair.actual} ordered={spec.mode === "query" ? spec.ordered : false} />
          ) : (
            <p className="text-sm text-ink-400">Run a query to compare it with the expected result.</p>
          ))}
        {s.tab === "plan" && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <button className="btn btn-secondary btn-sm" onClick={() => void s.explain()} disabled={s.explaining || spec.mode !== "query"}>
                {s.explaining ? <Spinner className="h-3.5 w-3.5" /> : <Gauge className="h-3.5 w-3.5" />} Explain my query
              </button>
              <span className="text-xs text-ink-400">
                {spec.mode === "query" ? "Runs EXPLAIN ANALYZE on the sample data, in your browser." : "Query plans are available for SELECT problems."}
              </span>
            </div>
            {s.plan && ("error" in s.plan ? <ErrorBox message={s.plan.error} /> : <PlanView plan={s.plan.plan} />)}
          </div>
        )}
        {s.tab === "history" && <HistoryList onLoad={onLoad} />}
      </div>
    </div>
  );
}

function ResultTab({ onShowDiff, totalDatasets }: { onShowDiff: () => void; totalDatasets: number }) {
  const s = useSqlWorkspace();
  const p = s.problem!;

  if (s.running || s.submitting) {
    return (
      <div className="grid h-full min-h-32 place-items-center text-sm text-ink-400">
        <span className="inline-flex items-center gap-2">
          <Spinner className="h-4 w-4 text-ember-500" />
          {s.submitting ? `Grading on ${totalDatasets} datasets…` : "Running…"}
        </span>
      </div>
    );
  }

  if (s.submit) {
    const r = s.submit;
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className={cn("text-lg font-semibold", VERDICT_TONE[r.status])}>{VERDICT_LABEL[r.status]}</span>
          <span className="text-sm text-ink-300">{r.message}</span>
        </div>
        <DatasetStrip result={r} total={totalDatasets} />
        {r.error && <ErrorBox message={r.error.message} />}
        {r.sampleDiff && (
          <button className="btn btn-secondary btn-sm" onClick={onShowDiff}>
            <CircleAlert className="h-3.5 w-3.5" /> Compare with the expected result
          </button>
        )}
        {r.status !== "ACCEPTED" && r.datasets.some((d) => d.hidden && !d.passed) && (
          <p className="text-xs text-ink-400">
            Your query is right on the sample data but not on a hidden one. Hidden datasets have different rows, ties, NULLs or empty tables — make sure
            nothing is hard-coded to the sample.
          </p>
        )}
      </div>
    );
  }

  if (!s.run) {
    return (
      <div className="grid h-full min-h-32 place-items-center px-6 text-center">
        <div className="max-w-md text-sm text-ink-400">
          <p className="text-ink-200">
            Press <span className="kbd">{MOD}</span> + <span className="kbd">Enter</span> to run your query.
          </p>
          <p className="mt-1.5">
            Queries run instantly on a real PostgreSQL in your browser, against the sample data. Submit grades it on the sample and {p.sql.hiddenDatasets} hidden datasets.
          </p>
        </div>
      </div>
    );
  }

  const { outcome, grade } = s.run;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        {outcome.ok ? (
          grade.passed ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-easy"><CheckCircle2 className="h-4 w-4" /> Matches the expected result</span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-hard"><XCircle className="h-4 w-4" /> Not quite</span>
          )
        ) : (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-hard">
            <XCircle className="h-4 w-4" /> {outcome.phase === "policy" ? "Not allowed here" : "Error"}
          </span>
        )}
        {outcome.ok && <span className="text-sm text-ink-300">{grade.passed ? "on the sample data. Submit to check the hidden datasets too." : grade.message}</span>}
        {outcome.ok && !grade.passed && grade.comparison && grade.comparison.reason !== "columns" && (
          <button className="text-sm font-medium text-ember-400 hover:text-ember-300" onClick={onShowDiff}>See the diff →</button>
        )}
      </div>
      {!outcome.ok && <ErrorBox message={outcome.error} line={s.marker?.line} />}
      {outcome.ok && p.sql.mode === "mutation" && <MutationSummary statements={outcome.statements} />}
      {outcome.ok && <OutputTables problem={p} output={outcome.output} checks={outcome.checks} />}
    </div>
  );
}

function HistoryList({ onLoad }: { onLoad: (sql: string) => void }) {
  const history = useSqlWorkspace((s) => s.history);
  if (!history.length) return <p className="text-sm text-ink-400">Queries you run on this problem show up here (saved in this browser).</p>;
  return (
    <ul className="divide-y divide-ink-800">
      {history.map((h) => (
        <li key={h.at}>
          <button className="flex w-full items-start gap-3 py-2 text-left hover:bg-ink-800/50" onClick={() => onLoad(h.sql)} title="Load into editor">
            <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", h.verdict === "pass" ? "bg-easy" : h.verdict === "fail" ? "bg-medium" : "bg-hard")} />
            <code className="line-clamp-2 min-w-0 flex-1 font-mono text-[12px] whitespace-pre-wrap text-ink-200">{h.sql}</code>
            <span className="shrink-0 text-xs text-ink-500">{timeAgo(new Date(h.at).toISOString())}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

// ── Submissions ──────────────────────────────────────────────────────────────

export function SqlSubmissions({ problemId, onLoad }: { problemId: string; onLoad: (sql: string) => void }) {
  const version = useSqlWorkspace((s) => s.submissionsVersion);
  const { data, error, loading, reload } = useAsync(() => api.submissionsFor(problemId), [problemId, version]);
  const [open, setOpen] = useState<Submission | null>(null);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading && !data) return <PageLoader label="Loading submissions" />;
  if (!data?.length) return <p className="px-5 py-6 text-sm text-ink-400">No submissions yet. Submit grades your query on every dataset.</p>;

  if (open) {
    const r = open.results as unknown as SqlJudgeResult | null;
    return (
      <div className="space-y-3 px-5 py-4">
        <button className="text-sm text-ink-400 hover:text-ink-100" onClick={() => setOpen(null)}>← All submissions</button>
        <div className="flex items-baseline gap-3">
          <span className={cn("text-lg font-semibold", VERDICT_TONE[open.status])}>{VERDICT_LABEL[open.status]}</span>
          <span className="text-sm text-ink-400">{timeAgo(open.submittedAt)}</span>
        </div>
        {r?.message && <p className="text-sm text-ink-300">{r.message}</p>}
        <pre className="overflow-x-auto rounded-lg border border-ink-700 bg-ink-900/60 p-3 font-mono text-[12.5px] text-ink-200">{open.sourceCode}</pre>
        <button className="btn btn-secondary btn-sm" onClick={() => onLoad(open.sourceCode ?? "")}>Load into editor</button>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-ink-800 px-3 py-2">
      {data.map((sub) => (
        <li key={sub.id}>
          <button className="flex w-full items-center gap-3 rounded-md px-2 py-2.5 text-left text-sm hover:bg-ink-800/60" onClick={() => setOpen(sub)}>
            <span className={cn("font-medium", VERDICT_TONE[sub.status])}>{VERDICT_LABEL[sub.status]}</span>
            <span className="chip">SQL</span>
            {sub.runtimeMs !== null && <span className="text-xs text-ink-400">{sub.runtimeMs} ms</span>}
            <span className="ml-auto text-xs text-ink-500">{timeAgo(sub.submittedAt)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

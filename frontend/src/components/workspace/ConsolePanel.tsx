import { CheckCircle2, Clock, Cpu, EyeOff, FlaskConical, Plus, Terminal, X, XCircle } from "lucide-react";
import { useWorkspace, type ConsoleResult } from "../../store/useWorkspaceStore";
import type { Signature, TestResult } from "../../lib/types";
import { VERDICT_LABEL } from "../../lib/format";
import { inputLabels, jsonError, splitLines } from "./io";
import { Spinner, Tabs } from "../ui";
import { cn } from "../../lib/cn";

function Field({ label, value, tone }: { label: string; value: string; tone?: "good" | "bad" }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-ink-400">{label}</p>
      <pre className={cn("max-h-40 overflow-auto rounded-lg border bg-ink-900 px-3 py-2 font-mono text-[13px] leading-relaxed whitespace-pre-wrap break-all",
        tone === "bad" ? "border-hard/30 text-hard" : tone === "good" ? "border-easy/25 text-ink-100" : "border-ink-700 text-ink-100")}>
        {value === "" ? <span className="text-ink-500">(empty)</span> : value}
      </pre>
    </div>
  );
}

function CaseEditor({ signature }: { signature: Signature | null }) {
  const { cases, activeCase, setActiveCase, setCaseInput, addCase, removeCase } = useWorkspace();
  const current = cases[activeCase];
  const lines = current ? splitLines(current.input) : [];
  const labels = inputLabels(signature, lines.length);

  return (
    <div className="p-4">
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {cases.map((c, i) => (
          <span key={c.id} className="group relative">
            <button onClick={() => setActiveCase(i)}
              className={cn("h-7 rounded-md px-3 text-[13px] transition-colors", i === activeCase ? "bg-ink-700 text-ink-100" : "text-ink-400 hover:bg-ink-800 hover:text-ink-200")}>
              Case {i + 1}
            </button>
            {c.custom && (
              <button onClick={() => removeCase(i)} aria-label={`Remove case ${i + 1}`}
                className="absolute -top-1.5 -right-1.5 hidden h-4 w-4 place-items-center rounded-full bg-ink-600 text-ink-200 group-hover:grid">
                <X className="h-2.5 w-2.5" />
              </button>
            )}
          </span>
        ))}
        {signature && cases.length < 6 && (
          <button onClick={addCase} className="btn btn-ghost btn-icon h-7 w-7" title="Add a custom test case" aria-label="Add test case"><Plus className="h-4 w-4" /></button>
        )}
      </div>
      {current && (
        <div className="space-y-3">
          {lines.map((line, i) => {
            const err = signature ? jsonError(line) : null;
            return (
              <label key={i} className="block">
                <span className="mb-1.5 block font-mono text-xs text-ink-400">{labels[i]} =</span>
                <textarea
                  value={line}
                  spellCheck={false}
                  rows={Math.min(4, Math.max(1, Math.ceil(line.length / 70)))}
                  onChange={(e) => {
                    const next = [...lines];
                    next[i] = e.target.value.replace(/\n/g, "");
                    setCaseInput(activeCase, next.join("\n"));
                  }}
                  className={cn("textarea resize-y font-mono text-[13px]", err && "border-hard/50 focus:border-hard focus:ring-hard/20")}
                />
                {err && <span className="mt-1 block text-xs text-hard">{err}</span>}
              </label>
            );
          })}
          {current.custom && <p className="text-xs text-ink-500">Custom case: the expected output comes from the reference solution.</p>}
        </div>
      )}
    </div>
  );
}

function CaseResult({ r, labels }: { r: TestResult; labels: string[] }) {
  if (r.compileOutput) return <Field label="Compile error" value={r.compileOutput} tone="bad" />;
  if (r.hidden) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-sm text-ink-300">
        <EyeOff className="h-4 w-4 text-ink-500" /> This is a hidden test, so its input and output are not shown.
      </div>
    );
  }
  const lines = (r.input ?? "").split("\n");
  return (
    <div className="space-y-3">
      {lines.map((l, i) => <Field key={i} label={`${labels[i] ?? "input"} =`} value={l} />)}
      <Field label="Output" value={(r.stdout ?? "").trim()} tone={r.passed ? "good" : "bad"} />
      <Field label="Expected" value={r.expected ?? ""} />
      {r.stderr && <Field label={r.passed ? "Stderr" : "Error"} value={r.stderr} tone={r.passed ? undefined : "bad"} />}
    </div>
  );
}

function VerdictHeader({ status, passed, total, runtimeMs, memoryKb }: { status: keyof typeof VERDICT_LABEL; passed: number; total: number; runtimeMs?: number | null; memoryKb?: number | null }) {
  const ok = status === "ACCEPTED";
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className={cn("flex items-center gap-2 text-lg font-semibold", ok ? "text-easy" : "text-hard")}>
        {ok ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />} {VERDICT_LABEL[status]}
      </span>
      <span className="text-sm text-ink-400">{passed} / {total} tests passed</span>
      {runtimeMs != null && <span className="flex items-center gap-1 text-sm text-ink-400"><Clock className="h-3.5 w-3.5" /> {runtimeMs} ms</span>}
      {memoryKb != null && <span className="flex items-center gap-1 text-sm text-ink-400"><Cpu className="h-3.5 w-3.5" /> {(memoryKb / 1024).toFixed(1)} MB</span>}
    </div>
  );
}

function ResultView({ result, signature }: { result: ConsoleResult; signature: Signature | null }) {
  const { activeCase, setActiveCase } = useWorkspace();
  if (result.kind === "error") {
    return <div className="p-4"><Field label="Could not run" value={result.message} tone="bad" /></div>;
  }

  const results = result.kind === "run" ? result.result.results : result.submission.results ?? [];
  const status = result.kind === "run" ? result.result.status : result.submission.status;
  const passed = results.filter((r) => r.passed).length;
  const labels = inputLabels(signature, (results[0]?.input ?? "").split("\n").length);
  const compile = results.find((r) => r.compileOutput);

  if (result.kind === "submit") {
    const firstFail = results.find((r) => !r.passed);
    return (
      <div className="p-4">
        <VerdictHeader status={status} passed={passed} total={results.length} runtimeMs={result.submission.runtimeMs} memoryKb={result.submission.memoryKb} />
        <div className="mb-4 flex flex-wrap gap-1">
          {results.map((r) => (
            <span key={r.index} title={`Test ${r.index + 1}: ${r.status}${r.hidden ? " (hidden)" : ""}`}
              className={cn("h-2 w-5 rounded-full", r.passed ? "bg-easy/80" : "bg-hard")} />
          ))}
        </div>
        {compile ? <Field label="Compile error" value={compile.compileOutput!} tone="bad" /> : firstFail ? (
          <>
            <p className="mb-3 text-sm text-ink-300">First failing test: #{firstFail.index + 1} ({firstFail.status})</p>
            <CaseResult r={firstFail} labels={labels} />
          </>
        ) : (
          <p className="rounded-lg border border-easy/25 bg-easy/5 px-4 py-3 text-sm text-ink-200">
            All {results.length} tests passed, including the hidden ones. Nicely done.
          </p>
        )}
      </div>
    );
  }

  const r = results[Math.min(activeCase, results.length - 1)];
  return (
    <div className="p-4">
      <VerdictHeader status={status} passed={passed} total={results.length} />
      {compile ? <Field label="Compile error" value={compile.compileOutput!} tone="bad" /> : (
        <>
          <div className="mb-4 flex flex-wrap gap-1.5">
            {results.map((x, i) => (
              <button key={i} onClick={() => setActiveCase(i)}
                className={cn("flex h-7 items-center gap-1.5 rounded-md px-3 text-[13px]", i === activeCase ? "bg-ink-700 text-ink-100" : "text-ink-400 hover:bg-ink-800")}>
                <span className={cn("h-1.5 w-1.5 rounded-full", x.passed ? "bg-easy" : "bg-hard")} /> Case {i + 1}
              </button>
            ))}
          </div>
          {r && <CaseResult r={r} labels={labels} />}
        </>
      )}
    </div>
  );
}

export function ConsolePanel() {
  const { problem, consoleTab, setConsoleTab, result, running, submitting } = useWorkspace();
  const busy = running || submitting;
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 shrink-0 items-center border-b border-ink-700/70 px-2">
        <Tabs
          value={consoleTab}
          onChange={setConsoleTab}
          tabs={[
            { id: "cases", label: "Test cases", icon: <FlaskConical className="h-3.5 w-3.5" /> },
            { id: "result", label: "Result", icon: <Terminal className="h-3.5 w-3.5" /> },
          ]}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {consoleTab === "cases" ? (
          <CaseEditor signature={problem?.signature ?? null} />
        ) : busy ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-ink-400">
            <Spinner className="h-5 w-5 text-ember-500" />
            {submitting ? "Judging against all tests…" : "Running sample cases…"}
          </div>
        ) : result ? (
          <ResultView result={result} signature={problem?.signature ?? null} />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-ink-500">Run your code to see results here.</div>
        )}
      </div>
    </div>
  );
}

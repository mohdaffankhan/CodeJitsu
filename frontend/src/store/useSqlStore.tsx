import { create } from "zustand";
import toast from "react-hot-toast";
import { checkPolicy, lineColAt } from "@sql-shared/policy";
import { gradeRun, type Grade } from "@sql-shared/grade";
import type { RunOutcome, TableInfo } from "@sql-shared/runner";
import { api } from "../lib/api";
import { apiErrorMessage } from "../lib/axios";
import { sqlEngine, SqlTimeoutError } from "../lib/sql/client";
import { setCompletionSchema } from "../lib/sql/monaco";
import type { SqlJudgeResult, SqlProblem } from "../lib/types";

export type SqlResultTab = "result" | "diff" | "plan" | "history";

export type EditorMarker = { line: number; column: number; message: string } | null;

export type RunState = { outcome: RunOutcome; grade: Grade; at: number };

export type HistoryEntry = { sql: string; at: number; verdict: "pass" | "fail" | "error" };

const codeKey = (id: string) => `cj:sql:${id}`;
const historyKey = (id: string) => `cj:sql-history:${id}`;
const HISTORY_MAX = 20;

function readHistory(id: string): HistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem(historyKey(id)) ?? "[]");
  } catch {
    return [];
  }
}

type SqlWorkspaceState = {
  problem: SqlProblem | null;
  code: string;
  running: boolean;
  submitting: boolean;
  explaining: boolean;
  tab: SqlResultTab;
  run: RunState | null;
  submit: SqlJudgeResult | null;
  plan: { plan: unknown } | { error: string } | null;
  marker: EditorMarker;
  tables: TableInfo[];
  history: HistoryEntry[];
  submissionsVersion: number;

  init: (p: SqlProblem) => void;
  setCode: (code: string) => void;
  resetCode: () => void;
  setTab: (tab: SqlResultTab) => void;
  runQuery: () => Promise<void>;
  submitQuery: () => Promise<SqlJudgeResult | null>;
  explain: () => Promise<void>;
  loadSchema: () => Promise<void>;
};

function markerFrom(sql: string, position: number | undefined, message: string): EditorMarker {
  if (position === undefined) return null;
  const { line, column } = lineColAt(sql, position);
  return { line, column, message };
}

export const useSqlWorkspace = create<SqlWorkspaceState>((set, get) => ({
  problem: null,
  code: "",
  running: false,
  submitting: false,
  explaining: false,
  tab: "result",
  run: null,
  submit: null,
  plan: null,
  marker: null,
  tables: [],
  history: [],
  submissionsVersion: 0,

  init: (p) => {
    const sameProblem = get().problem?.id === p.id;
    set({
      problem: p,
      ...(sameProblem
        ? {}
        : {
            code: localStorage.getItem(codeKey(p.id)) ?? p.sql.starter,
            run: null,
            submit: null,
            plan: null,
            marker: null,
            tab: "result",
            tables: [],
            history: readHistory(p.id),
          }),
    });
    if (!sameProblem) void get().loadSchema();
  },

  setCode: (code) => {
    const p = get().problem;
    if (p) localStorage.setItem(codeKey(p.id), code);
    set({ code, marker: null });
  },

  resetCode: () => {
    const p = get().problem;
    if (!p) return;
    localStorage.removeItem(codeKey(p.id));
    set({ code: p.sql.starter, marker: null });
  },

  setTab: (tab) => set({ tab }),

  loadSchema: async () => {
    const p = get().problem;
    if (!p) return;
    try {
      const tables = await sqlEngine.introspect(p.sql.sample.setup);
      if (get().problem?.id !== p.id) return;
      setCompletionSchema(tables);
      set({ tables });
    } catch (err) {
      console.error("[sql] schema", err);
    }
  },

  runQuery: async () => {
    const { problem: p, code } = get();
    if (!p || get().running) return;
    const spec = p.sql;

    // Policy problems are reported instantly, before touching the engine.
    const policy = checkPolicy(code, { mode: spec.mode });
    if (!policy.ok) {
      const outcome: RunOutcome = { ok: false, phase: "policy", error: policy.error, position: policy.offset, ms: 0 };
      set({
        run: { outcome, grade: gradeRun(outcome, spec.sample.expected, spec), at: Date.now() },
        marker: markerFrom(code, policy.offset, policy.error),
        tab: "result",
      });
      return;
    }

    set({ running: true, marker: null });
    try {
      const outcome = await sqlEngine.run({ setup: spec.sample.setup, sql: code, mode: spec.mode, checks: spec.checks, maxRows: 1000 });
      const grade = gradeRun(outcome, spec.sample.expected, spec);
      const entry: HistoryEntry = { sql: code, at: Date.now(), verdict: !outcome.ok ? "error" : grade.passed ? "pass" : "fail" };
      const history = [entry, ...get().history.filter((h) => h.sql !== code)].slice(0, HISTORY_MAX);
      localStorage.setItem(historyKey(p.id), JSON.stringify(history));
      set({
        run: { outcome, grade, at: Date.now() },
        marker: outcome.ok ? null : markerFrom(code, outcome.position, outcome.error),
        tab: outcome.ok && !grade.passed ? "diff" : "result",
        history,
        submit: null,
      });
    } catch (err) {
      const message = err instanceof SqlTimeoutError ? err.message : `The SQL engine failed: ${(err as Error).message}`;
      const outcome: RunOutcome = { ok: false, phase: "query", error: message, ms: 0 };
      set({ run: { outcome, grade: { passed: false, status: "TIME_LIMIT_EXCEEDED", message }, at: Date.now() }, tab: "result" });
    } finally {
      set({ running: false });
    }
  },

  submitQuery: async () => {
    const { problem: p, code } = get();
    if (!p || get().submitting) return null;
    if (!code.trim()) {
      toast.error("Write a query first");
      return null;
    }
    set({ submitting: true, marker: null });
    try {
      const { result } = await api.sqlSubmit(p.id, code);
      set((s) => ({
        submit: result,
        tab: result.sampleDiff ? "diff" : "result",
        marker: result.error?.position !== undefined ? markerFrom(code, result.error.position, result.error.message) : null,
        submissionsVersion: s.submissionsVersion + 1,
      }));
      if (result.status === "ACCEPTED") toast.success("Accepted!");
      return result;
    } catch (err) {
      toast.error(apiErrorMessage(err, "Submission failed"));
      return null;
    } finally {
      set({ submitting: false });
    }
  },

  explain: async () => {
    const { problem: p, code } = get();
    if (!p || get().explaining) return;
    set({ explaining: true, tab: "plan" });
    try {
      const r = await sqlEngine.explain(p.sql.sample.setup, code);
      set({ plan: r.ok ? { plan: r.plan } : { error: r.error } });
    } catch (err) {
      set({ plan: { error: (err as Error).message } });
    } finally {
      set({ explaining: false });
    }
  },
}));

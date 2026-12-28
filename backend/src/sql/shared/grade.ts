/**
 * Grades one run against one dataset's expected result. Shared by the browser
 * (instant feedback on the sample) and the server judge (every dataset).
 */
import { type Comparison, compareResults, type ResultSet } from "./compare";
import type { RunOutcome } from "./runner";
import type { SqlMode } from "./policy";
import type { SqlDataset, SqlJudgeResult } from "./types";

export type Grade = {
  passed: boolean;
  status: SqlJudgeResult["status"];
  message: string;
  comparison?: Comparison;
  /** The pair that was compared (for the diff view). */
  expected?: ResultSet;
  actual?: ResultSet | null;
  /** Mutation problems: which check failed. */
  checkIndex?: number;
};

const EMPTY: ResultSet = { columns: [], types: [], rows: [] };

export function gradeRun(
  outcome: RunOutcome,
  expected: SqlDataset["expected"],
  opts: { mode: SqlMode; ordered: boolean }
): Grade {
  if (!outcome.ok) {
    const status: Grade["status"] =
      outcome.phase === "policy" ? "COMPILE_ERROR" : outcome.phase === "check" ? "WRONG_ANSWER" : "RUNTIME_ERROR";
    return { passed: false, status, message: outcome.error };
  }

  if (opts.mode === "query") {
    const want = expected.output ?? EMPTY;
    const got = outcome.output ?? EMPTY;
    const comparison = compareResults(want, got, opts.ordered);
    return {
      passed: comparison.ok,
      status: comparison.ok ? "ACCEPTED" : "WRONG_ANSWER",
      message: comparison.message,
      comparison,
      expected: want,
      actual: got,
    };
  }

  const wantChecks = expected.checks ?? [];
  for (let i = 0; i < wantChecks.length; i++) {
    const got = outcome.checks[i] ?? EMPTY;
    const comparison = compareResults(wantChecks[i], got, false);
    if (!comparison.ok) {
      return {
        passed: false,
        status: "WRONG_ANSWER",
        message: `After your statements, the data is not in the expected state. ${comparison.message}`,
        comparison,
        expected: wantChecks[i],
        actual: got,
        checkIndex: i,
      };
    }
  }
  return {
    passed: true,
    status: "ACCEPTED",
    message: "Correct — the tables end up exactly in the expected state.",
    expected: wantChecks[0],
    actual: outcome.checks[0] ?? null,
    checkIndex: 0,
  };
}

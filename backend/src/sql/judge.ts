/**
 * Grades a SQL submission on every dataset of a problem (the visible sample
 * first, then the hidden ones), stopping at the first failure. Hidden datasets
 * catch answers hard-coded to the sample, and are never described in detail.
 */
import { config } from "../config/config";
import { SqlJudgePool } from "./pool";
import { checkPolicy } from "./shared/policy";
import { gradeRun } from "./shared/grade";
import type { SqlJudgeResult, SqlSpec } from "./shared/types";

let pool: SqlJudgePool | null = null;

export function getSqlPool(): SqlJudgePool {
  if (!pool) pool = new SqlJudgePool(config.sqlJudge.workers, config.sqlJudge.timeoutMs);
  return pool;
}

export async function closeSqlPool() {
  if (pool) await pool.close();
  pool = null;
}

/** Postgres details can quote hidden rows (e.g. a duplicate key value); keep only the first line. */
const firstLine = (s: string) => s.split("\n")[0];

export async function judgeSql(spec: Pick<SqlSpec, "mode" | "ordered" | "checks" | "datasets">, sql: string, judgePool = getSqlPool()): Promise<SqlJudgeResult> {
  const policy = checkPolicy(sql, { mode: spec.mode });
  if (!policy.ok) {
    return {
      status: "COMPILE_ERROR",
      message: policy.error,
      datasets: [],
      error: { message: policy.error, position: policy.offset, phase: "policy" },
    };
  }

  const verdicts: SqlJudgeResult["datasets"] = [];
  for (const [index, dataset] of spec.datasets.entries()) {
    const hidden = index > 0;
    const outcome = await judgePool.run({ setup: dataset.setup, sql, mode: spec.mode, checks: spec.checks });

    if (!outcome.ok && outcome.phase === "timeout") {
      verdicts.push({ index, hidden, passed: false, message: outcome.error });
      return { status: "TIME_LIMIT_EXCEEDED", message: outcome.error, datasets: verdicts };
    }
    if (!outcome.ok && outcome.phase === "setup") {
      // An authoring bug, not the learner's fault.
      throw new Error(`Dataset ${index} of this problem failed to load: ${outcome.error}`);
    }

    const grade = gradeRun(outcome, dataset.expected, { mode: spec.mode, ordered: spec.ordered });
    const message = hidden ? firstLine(grade.message) : grade.message;
    verdicts.push({ index, hidden, passed: grade.passed, message, ms: outcome.ok ? outcome.ms : undefined });

    if (!grade.passed) {
      const result: SqlJudgeResult = {
        status: grade.status,
        message: hidden ? `Failed on hidden dataset ${index}: ${message}` : message,
        datasets: verdicts,
      };
      if (!outcome.ok) {
        result.error = { message, position: hidden ? undefined : outcome.position, phase: outcome.phase };
      } else if (!hidden && grade.expected) {
        result.sampleDiff = { expected: grade.expected, actual: grade.actual ?? null, checkIndex: grade.checkIndex };
      }
      return result;
    }
  }

  return {
    status: "ACCEPTED",
    message: `Accepted — correct on all ${spec.datasets.length} datasets.`,
    datasets: verdicts,
  };
}

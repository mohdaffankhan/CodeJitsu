import { db } from "../libs/db";
import { SubmissionStatus, TutorAction, TutorRole } from "../generated/prisma";
import { PublicTestResult } from "../types/codebox.types";
import { ChatTurn } from "./llm/types";
import type { SqlJudgeResult, SqlSpec } from "../sql/shared/types";
import type { ResultSet } from "../sql/shared/compare";

/** A result set as a small text table for the prompt (first rows only). */
export function formatResultSet(r: ResultSet | null | undefined, maxRows = 8): string {
  if (!r) return "(no rows returned)";
  const lines = [r.columns.join(" | ")];
  for (const row of r.rows.slice(0, maxRows)) lines.push(row.map((c) => (c === null ? "NULL" : c)).join(" | "));
  if (r.rows.length > maxRows) lines.push(`… ${r.rows.length - maxRows} more rows`);
  return lines.join("\n");
}

/** The failing case of a SQL submission, as the tutor may see it (sample data only). */
function sqlFailingCase(result: SqlJudgeResult | null) {
  if (!result || result.status === "ACCEPTED") return null;
  if (result.sampleDiff) {
    return {
      input: "(sample dataset)",
      expected: formatResultSet(result.sampleDiff.expected),
      got: formatResultSet(result.sampleDiff.actual),
      error: result.message,
    };
  }
  const failed = result.datasets.find((d) => !d.passed);
  return {
    input: failed?.hidden ? "(hidden dataset)" : "(sample dataset)",
    expected: failed?.hidden ? "(hidden)" : "",
    got: null,
    error: result.error?.message ?? result.message,
  };
}

/** What the tutor is told about a SQL problem's tables and grading. */
export function sqlProblemNotes(spec: SqlSpec): string {
  return [
    `This is a SQL (PostgreSQL) problem. ${
      spec.mode === "query" ? "The learner writes one query; its result is graded." : "The learner writes data-changing statements; the resulting table state is graded."
    } Row order ${spec.ordered ? "IS" : "is NOT"} graded; column names are.`,
    `Database schema:\n${spec.schema}`,
  ].join("\n\n");
}

export const HISTORY_TURNS = 6;

/**
 * Loads everything the tutor needs from the database. The browser only sends
 * the problem id, the action, its message and the editor contents; problem data,
 * progress and test results are never trusted from the client.
 */
export async function loadTutorContext(userId: string, problemId: string) {
  const [problem, solved, failedSubmissions, lastSubmission, hintsGiven, recent] = await Promise.all([
    db.problem.findUnique({
      where: { id: problemId },
      select: {
        id: true,
        title: true,
        difficulty: true,
        description: true,
        constraints: true,
        examples: true,
        referenceSolutions: true,
        kind: true,
        sqlSpec: true,
      },
    }),
    db.problemSolved.findUnique({ where: { userId_problemId: { userId, problemId } }, select: { id: true } }),
    db.submission.count({ where: { userId, problemId, status: { not: SubmissionStatus.ACCEPTED } } }),
    db.submission.findFirst({
      where: { userId, problemId },
      orderBy: { submittedAt: "desc" },
      select: { status: true, results: true },
    }),
    db.tutorMessage.count({
      where: { userId, problemId, role: TutorRole.ASSISTANT, action: TutorAction.HINT, blocked: false },
    }),
    db.tutorMessage.findMany({
      where: { userId, problemId, blocked: false, flagged: false },
      orderBy: { createdAt: "desc" },
      take: HISTORY_TURNS,
      select: { role: true, content: true },
    }),
  ]);

  if (!problem) return null;

  // Only a *sample* failing case may be shown to the model (and thus to the student).
  const isSql = problem.kind === "SQL" && problem.sqlSpec;
  const results = (isSql ? [] : lastSubmission?.results ?? []) as PublicTestResult[];
  const failing = Array.isArray(results) ? results.find((r) => !r.passed && !r.hidden) : undefined;
  const hiddenFailure = Array.isArray(results) ? results.find((r) => !r.passed && r.hidden) : undefined;

  const codeFailingCase = failing
    ? {
        input: failing.input ?? "",
        expected: failing.expected ?? "",
        got: failing.stdout ?? null,
        error: failing.compileOutput ?? failing.stderr ?? null,
      }
    : hiddenFailure?.compileOutput
      ? { input: "(hidden test)", expected: "(hidden)", got: null, error: hiddenFailure.compileOutput }
      : null;

  const failingCase = isSql
    ? sqlFailingCase((lastSubmission?.results ?? null) as SqlJudgeResult | null)
    : codeFailingCase;
  const sqlSpec = isSql ? (problem.sqlSpec as unknown as SqlSpec) : null;

  // Rebuild alternating history oldest-first; providers expect user/assistant alternation.
  const history: ChatTurn[] = [];
  for (const m of recent.reverse()) {
    const role = m.role === TutorRole.USER ? "user" : "assistant";
    if (history.length && history[history.length - 1].role === role) continue;
    history.push({ role, content: m.content });
  }
  if (history.length && history[history.length - 1].role === "user") history.pop();

  const { sqlSpec: _spec, ...problemInfo } = problem;
  return {
    problem: {
      ...problemInfo,
      // The tutor needs the tables to talk about a SQL problem.
      description: sqlSpec ? `${problem.description}\n\n${sqlProblemNotes(sqlSpec)}` : problem.description,
    },
    isSql: Boolean(sqlSpec),
    referenceSolutions: (problem.referenceSolutions ?? {}) as Record<string, string>,
    solved: Boolean(solved),
    failedSubmissions,
    lastVerdict: lastSubmission?.status ?? null,
    failingCase,
    hintsGiven,
    history,
  };
}

export type TutorContext = NonNullable<Awaited<ReturnType<typeof loadTutorContext>>>;

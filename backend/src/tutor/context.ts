import { db } from "../libs/db";
import { SubmissionStatus, TutorAction, TutorRole } from "../generated/prisma";
import { PublicTestResult } from "../types/codebox.types";
import { ChatTurn } from "./llm/types";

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
  const results = (lastSubmission?.results ?? []) as PublicTestResult[];
  const failing = Array.isArray(results) ? results.find((r) => !r.passed && !r.hidden) : undefined;
  const hiddenFailure = Array.isArray(results) ? results.find((r) => !r.passed && r.hidden) : undefined;

  const failingCase = failing
    ? {
        input: failing.input ?? "",
        expected: failing.expected ?? "",
        got: failing.stdout ?? null,
        error: failing.compileOutput ?? failing.stderr ?? null,
      }
    : hiddenFailure?.compileOutput
      ? { input: "(hidden test)", expected: "(hidden)", got: null, error: hiddenFailure.compileOutput }
      : null;

  // Rebuild alternating history oldest-first; providers expect user/assistant alternation.
  const history: ChatTurn[] = [];
  for (const m of recent.reverse()) {
    const role = m.role === TutorRole.USER ? "user" : "assistant";
    if (history.length && history[history.length - 1].role === role) continue;
    history.push({ role, content: m.content });
  }
  if (history.length && history[history.length - 1].role === "user") history.pop();

  return {
    problem,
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

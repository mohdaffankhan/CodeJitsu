import { db } from "../libs/db";
import { Difficulty, ProblemKind, SubmissionStatus } from "../generated/prisma";

/** Belt ranks by number of solved problems (a nod to the "jitsu" in CodeJitsu). */
export const BELTS = [
  { name: "White", min: 0 },
  { name: "Yellow", min: 5 },
  { name: "Orange", min: 15 },
  { name: "Green", min: 30 },
  { name: "Blue", min: 50 },
  { name: "Brown", min: 70 },
  { name: "Black", min: 90 },
] as const;

export function beltFor(solved: number) {
  let index = 0;
  BELTS.forEach((b, i) => {
    if (solved >= b.min) index = i;
  });
  const next = BELTS[index + 1] ?? null;
  return {
    name: BELTS[index].name,
    index,
    solved,
    next: next ? { name: next.name, at: next.min, remaining: next.min - solved } : null,
  };
}

const dayKey = (d: Date) => d.toISOString().slice(0, 10);

/** Current and longest run of consecutive UTC days with at least one submission. */
export function streaks(days: string[], today = new Date()): { current: number; longest: number } {
  const set = new Set(days);
  const sorted = [...set].sort();
  let longest = 0;
  let run = 0;
  let prev: number | null = null;
  for (const d of sorted) {
    const t = Date.parse(d);
    run = prev !== null && t - prev === 86_400_000 ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = t;
  }
  // The current streak may end today or yesterday (today is not over yet).
  let current = 0;
  const cursor = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  if (!set.has(dayKey(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  while (set.has(dayKey(cursor))) {
    current++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return { current, longest };
}

export async function getUserStats(userId: string) {
  const since = new Date(Date.now() - 365 * 86_400_000);
  const [totalsByDifficulty, solved, submissionCount, acceptedCount, daily, languages, recent, tagRows, sqlRows] = await Promise.all([
    db.problem.groupBy({ by: ["difficulty"], where: { kind: ProblemKind.CODE }, _count: { _all: true } }),
    db.problemSolved.findMany({
      where: { userId },
      select: { solvedAt: true, problem: { select: { id: true, slug: true, title: true, difficulty: true, kind: true } } },
      orderBy: { solvedAt: "desc" },
    }),
    db.submission.count({ where: { userId } }),
    db.submission.count({ where: { userId, status: SubmissionStatus.ACCEPTED } }),
    db.$queryRaw<{ day: Date; count: bigint }[]>`
      SELECT date_trunc('day', "submittedAt") AS day, COUNT(*) AS count
      FROM "Submission" WHERE "userId" = ${userId} AND "submittedAt" >= ${since}
      GROUP BY 1 ORDER BY 1`,
    db.submission.groupBy({ by: ["languageName"], where: { userId, status: SubmissionStatus.ACCEPTED }, _count: { _all: true } }),
    db.submission.findMany({
      where: { userId },
      orderBy: { submittedAt: "desc" },
      take: 8,
      select: {
        id: true,
        status: true,
        languageName: true,
        runtimeMs: true,
        submittedAt: true,
        problem: { select: { id: true, slug: true, title: true, difficulty: true, kind: true } },
      },
    }),
    db.$queryRaw<{ tag: string; total: bigint; solved: bigint }[]>`
      SELECT t.tag, COUNT(*) AS total, COUNT(ps."id") AS solved
      FROM "Problem" p CROSS JOIN LATERAL unnest(p."tags") AS t(tag)
      LEFT JOIN "ProblemSolved" ps ON ps."problemId" = p."id" AND ps."userId" = ${userId}
      WHERE p."kind" = 'CODE'
      GROUP BY t.tag ORDER BY total DESC, t.tag LIMIT 12`,
    db.$queryRaw<{ track: string; total: bigint; solved: bigint }[]>`
      SELECT p."sqlSpec"->>'track' AS track, COUNT(*) AS total, COUNT(ps."id") AS solved
      FROM "Problem" p
      LEFT JOIN "ProblemSolved" ps ON ps."problemId" = p."id" AND ps."userId" = ${userId}
      WHERE p."kind" = 'SQL'
      GROUP BY 1`,
  ]);

  const total = Object.fromEntries(Object.values(Difficulty).map((d) => [d, 0])) as Record<Difficulty, number>;
  totalsByDifficulty.forEach((t) => (total[t.difficulty] = t._count._all));
  const solvedBy = Object.fromEntries(Object.values(Difficulty).map((d) => [d, 0])) as Record<Difficulty, number>;
  solved.filter((s) => s.problem.kind === ProblemKind.CODE).forEach((s) => solvedBy[s.problem.difficulty]++);
  const codeSolved = solved.filter((s) => s.problem.kind === ProblemKind.CODE).length;

  const sqlProgress = { lesson: { solved: 0, total: 0 }, challenge: { solved: 0, total: 0 } };
  for (const row of sqlRows) {
    const track = row.track === "challenge" ? "challenge" : "lesson";
    sqlProgress[track].total = Number(row.total);
    sqlProgress[track].solved = Number(row.solved);
  }

  const heatmap = daily.map((d) => ({ date: dayKey(new Date(d.day)), count: Number(d.count) }));

  return {
    belt: beltFor(solved.length),
    // Belts count everything solved; the difficulty breakdown is for the code catalog.
    solved: { total: codeSolved, byDifficulty: solvedBy },
    sql: sqlProgress,
    problems: { total: Object.values(total).reduce((a, b) => a + b, 0), byDifficulty: total },
    submissions: {
      total: submissionCount,
      accepted: acceptedCount,
      acceptanceRate: submissionCount ? Math.round((acceptedCount / submissionCount) * 1000) / 10 : null,
    },
    streak: streaks(heatmap.map((h) => h.date)),
    heatmap,
    languages: languages
      .map((l) => ({ language: l.languageName, accepted: l._count._all }))
      .sort((a, b) => b.accepted - a.accepted),
    topics: tagRows.map((t) => ({ tag: t.tag, total: Number(t.total), solved: Number(t.solved) })),
    recentSubmissions: recent,
    recentlySolved: solved.slice(0, 8).map((s) => ({ ...s.problem, solvedAt: s.solvedAt })),
  };
}

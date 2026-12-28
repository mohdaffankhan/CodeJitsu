import { Response } from "express";
import { StatusCodes } from "http-status-codes";
import { z } from "zod";
import { db } from "../libs/db";
import { authRequest } from "../middlewares/authMiddleware";
import { ApiError } from "../utils/apiError";
import { ApiResponse } from "../utils/apiResponse";
import { asyncHandler } from "../utils/asyncHandler";
import { assertAuthenticated } from "../utils/auth";
import { validateOrThrow } from "../utils/validation";
import { config } from "../config/config";
import { ProblemKind, SubmissionStatus } from "../generated/prisma";
import { judgeSql } from "../sql/judge";
import { PoolBusyError } from "../sql/pool";
import { MAX_SQL_LENGTH } from "../sql/shared/policy";
import type { PublicSqlSpec, SqlSpec } from "../sql/shared/types";

/** Submission.languageId for SQL (Codebox language ids are all positive). */
export const SQL_LANGUAGE_ID = 0;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function toPublicSpec(spec: SqlSpec): PublicSqlSpec {
  const { datasets, ...rest } = spec;
  return { ...rest, sample: datasets[0], hiddenDatasets: Math.max(0, datasets.length - 1) };
}

export type SqlProblemRow = {
  id: string;
  slug: string;
  title: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  tags: string[];
  mode: "query" | "mutation";
  database: string | null;
  track: "lesson" | "challenge";
  chapter: string;
  chapterDescription: string | null;
};

export const listSqlProblems = () => db.$queryRaw<SqlProblemRow[]>`
  SELECT p."id", p."slug", p."title", p."difficulty"::text AS "difficulty", p."tags",
         p."sqlSpec"->>'mode' AS "mode", p."sqlSpec"->>'database' AS "database",
         p."sqlSpec"->>'track' AS "track", p."sqlSpec"->>'chapter' AS "chapter",
         p."sqlSpec"->>'chapterDescription' AS "chapterDescription"
  FROM "Problem" p WHERE p."kind" = 'SQL' ORDER BY p."position"`;

/** GET /sql/track — chapters with their lessons/challenges and the caller's progress. */
const getTrack = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  const [problems, solved, attempted, totals, accepted, databases] = await Promise.all([
    // Only the spec fields the list needs: sqlSpec also holds every dataset.
    listSqlProblems(),
    db.problemSolved.findMany({ where: { userId, problem: { kind: ProblemKind.SQL } }, select: { problemId: true } }),
    db.submission.findMany({
      where: { userId, problem: { kind: ProblemKind.SQL } },
      distinct: ["problemId"],
      select: { problemId: true },
    }),
    db.submission.groupBy({ by: ["problemId"], where: { problem: { kind: ProblemKind.SQL } }, _count: { _all: true } }),
    db.submission.groupBy({
      by: ["problemId"],
      where: { problem: { kind: ProblemKind.SQL }, status: SubmissionStatus.ACCEPTED },
      _count: { _all: true },
    }),
    db.sqlDatabase.findMany({ orderBy: { position: "asc" }, select: { name: true, title: true, description: true } }),
  ]);

  const solvedSet = new Set(solved.map((s) => s.problemId));
  const attemptedSet = new Set(attempted.map((s) => s.problemId));
  const totalBy = new Map(totals.map((t) => [t.problemId, t._count._all]));
  const acceptedBy = new Map(accepted.map((t) => [t.problemId, t._count._all]));

  type Chapter = { title: string; track: "lesson" | "challenge"; description: string | null; problems: unknown[] };
  const chapters: Chapter[] = [];
  const progress = { lesson: { solved: 0, total: 0 }, challenge: { solved: 0, total: 0 } };

  for (const p of problems) {
    const spec = p;
    let chapter = chapters[chapters.length - 1];
    if (!chapter || chapter.title !== spec.chapter) {
      chapter = { title: spec.chapter, track: spec.track, description: spec.chapterDescription, problems: [] };
      chapters.push(chapter);
    }
    const status = solvedSet.has(p.id) ? "SOLVED" : attemptedSet.has(p.id) ? "ATTEMPTED" : null;
    const total = totalBy.get(p.id) ?? 0;
    chapter.problems.push({
      id: p.id,
      slug: p.slug,
      title: p.title,
      difficulty: p.difficulty,
      tags: p.tags,
      mode: spec.mode,
      database: spec.database,
      status,
      acceptanceRate: total ? Math.round(((acceptedBy.get(p.id) ?? 0) / total) * 1000) / 10 : null,
    });
    progress[spec.track].total++;
    if (status === "SOLVED") progress[spec.track].solved++;
  }

  res.status(StatusCodes.OK).json(new ApiResponse(StatusCodes.OK, "SQL track fetched", { chapters, progress, databases }));
});

/** GET /sql/problems/:idOrSlug — the problem with its sample dataset only. */
const getSqlProblem = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  const { id } = req.params;
  const isAdmin = req.user?.role === "ADMIN";

  const problem = await db.problem.findFirst({
    where: { kind: ProblemKind.SQL, ...(UUID.test(id) ? { id } : { slug: id }) },
    select: {
      id: true,
      slug: true,
      title: true,
      difficulty: true,
      tags: true,
      description: true,
      hints: true,
      editorial: true,
      position: true,
      sqlSpec: true,
      referenceSolutions: isAdmin,
    },
  });
  if (!problem || !problem.sqlSpec) throw new ApiError(StatusCodes.NOT_FOUND, "SQL problem not found");

  const [solved, failed, total, accepted, prev, next] = await Promise.all([
    db.problemSolved.findUnique({ where: { userId_problemId: { userId, problemId: problem.id } }, select: { solvedAt: true } }),
    db.submission.count({ where: { userId, problemId: problem.id, status: { not: SubmissionStatus.ACCEPTED } } }),
    db.submission.count({ where: { problemId: problem.id } }),
    db.submission.count({ where: { problemId: problem.id, status: SubmissionStatus.ACCEPTED } }),
    db.problem.findFirst({
      where: { kind: ProblemKind.SQL, position: { lt: problem.position ?? 0 } },
      orderBy: { position: "desc" },
      select: { id: true, slug: true, title: true },
    }),
    db.problem.findFirst({
      where: { kind: ProblemKind.SQL, position: { gt: problem.position ?? 0 } },
      orderBy: { position: "asc" },
      select: { id: true, slug: true, title: true },
    }),
  ]);

  const unlockAfter = config.tutor.solutionUnlockFailedAttempts;
  const editorialUnlocked = isAdmin || Boolean(solved) || failed >= unlockAfter;
  const { sqlSpec, editorial, ...rest } = problem;

  res.status(StatusCodes.OK).json(
    new ApiResponse(StatusCodes.OK, "SQL problem fetched", {
      ...rest,
      kind: "SQL",
      sql: toPublicSpec(sqlSpec as unknown as SqlSpec),
      editorial: editorialUnlocked ? editorial : null,
      hasEditorial: Boolean(editorial),
      progress: {
        solved: Boolean(solved),
        solvedAt: solved?.solvedAt ?? null,
        failedSubmissions: failed,
        editorialUnlocked,
        attemptsUntilUnlock: editorialUnlocked ? 0 : unlockAfter - failed,
      },
      stats: { submissions: total, accepted, acceptanceRate: total ? Math.round((accepted / total) * 1000) / 10 : null },
      navigation: { prev, next },
    })
  );
});

const submitSchema = z.object({
  sql: z.string().min(1, "Write a query first").max(MAX_SQL_LENGTH, `Query exceeds ${MAX_SQL_LENGTH} characters`),
});

/** POST /sql/submit/:problemId — grades on every dataset, records the submission. */
const submitSql = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  const { problemId } = req.params;
  if (!UUID.test(problemId)) throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid problem id");
  const { sql } = validateOrThrow(submitSchema.safeParse(req.body));

  const problem = await db.problem.findFirst({ where: { id: problemId, kind: ProblemKind.SQL }, select: { sqlSpec: true } });
  if (!problem?.sqlSpec) throw new ApiError(StatusCodes.NOT_FOUND, "SQL problem not found");

  let result;
  try {
    result = await judgeSql(problem.sqlSpec as unknown as SqlSpec, sql);
  } catch (err) {
    if (err instanceof PoolBusyError) throw new ApiError(StatusCodes.SERVICE_UNAVAILABLE, err.message);
    throw err;
  }
  const status = SubmissionStatus[result.status];
  const runtimeMs = Math.round(result.datasets.reduce((n, d) => n + (d.ms ?? 0), 0));

  const submission = await db.$transaction(async (tx) => {
    const created = await tx.submission.create({
      data: {
        problemId,
        userId,
        languageId: SQL_LANGUAGE_ID,
        languageName: "SQL",
        sourceCode: sql,
        status,
        results: result,
        runtimeMs,
      },
      include: { problem: { select: { id: true, title: true, slug: true } } },
    });
    if (status === SubmissionStatus.ACCEPTED) {
      await tx.problemSolved.upsert({
        where: { userId_problemId: { userId, problemId } },
        create: { userId, problemId },
        update: {},
      });
    }
    return created;
  });

  res
    .status(StatusCodes.CREATED)
    .json(new ApiResponse(StatusCodes.CREATED, status === "ACCEPTED" ? "Accepted" : "Submission recorded", { submission, result }));
});

/** GET /sql/databases — sample databases for the playground, with their setup SQL. */
const getDatabases = asyncHandler(async (req: authRequest, res: Response) => {
  assertAuthenticated(req);
  const databases = await db.sqlDatabase.findMany({
    orderBy: { position: "asc" },
    select: { name: true, title: true, description: true, setup: true },
  });
  res.setHeader("Cache-Control", "private, max-age=300");
  res.status(StatusCodes.OK).json(new ApiResponse(StatusCodes.OK, "Databases fetched", databases));
});

export { getTrack, getSqlProblem, submitSql, getDatabases };

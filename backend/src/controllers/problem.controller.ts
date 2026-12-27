import { Response } from "express";
import { StatusCodes } from "http-status-codes";
import { db } from "../libs/db";
import { authRequest } from "../middlewares/authMiddleware";
import { ApiError } from "../utils/apiError";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/apiResponse";
import { handleZodError } from "../utils/handleZodError";
import { assertAuthenticated } from "../utils/auth";
import { validateProblemData, validateUpdatedData } from "../validations/problem.validation";
import { getLanguage, verifyReferenceSolutions } from "../libs/codebox.lib";
import { Prisma, ProblemKind, SubmissionStatus } from "../generated/prisma";
import { config } from "../config/config";

type IncomingTestCase = { input: unknown; output: unknown; isSample?: boolean };

/** If the author flagged no samples, expose the first two tests so users have something to run. */
function withSampleFlags(testCases: IncomingTestCase[]) {
  const anyFlagged = testCases.some((t) => t.isSample);
  return testCases.map((t, i) => ({
    input: t.input as Prisma.InputJsonValue,
    output: t.output as Prisma.InputJsonValue,
    isSample: anyFlagged ? Boolean(t.isSample) : i < 2,
  }));
}

function assertLanguagesSupported(...maps: (Record<string, string> | undefined)[]) {
  for (const map of maps) {
    for (const lang of Object.keys(map ?? {})) {
      if (!getLanguage(lang)) throw new ApiError(StatusCodes.BAD_REQUEST, `Unsupported language: ${lang}`);
    }
  }
}

// Fields every authenticated user may see. referenceSolutions and hidden tests are excluded.
const publicProblemSelect = {
  id: true,
  title: true,
  description: true,
  difficulty: true,
  tags: true,
  examples: true,
  constraints: true,
  hints: true,
  editorial: true,
  codeSnippets: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ProblemSelect;

const createProblem = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  const data = handleZodError(validateProblemData(req.body));
  assertLanguagesSupported(data.codeSnippets, data.referenceSolutions);

  const existing = await db.problem.findUnique({ where: { title: data.title }, select: { id: true } });
  if (existing) throw new ApiError(StatusCodes.CONFLICT, "Problem already exists");

  // Every reference solution must pass every test before the problem is published.
  await verifyReferenceSolutions(data.referenceSolutions, data.testCases);

  const { testCases, ...fields } = data;
  const problem = await db.problem.create({
    data: { ...fields, userId, testCases: { create: withSampleFlags(testCases) } },
    include: { testCases: true },
  });

  res.status(StatusCodes.CREATED).json(new ApiResponse(StatusCodes.CREATED, "Problem created successfully", problem));
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * GET /problems/get-problem/:id accepts an id or a slug. Students get sample
 * tests only, no reference solutions, and the editorial only once it is
 * unlocked (solved, or the same failure threshold that unlocks the tutor's
 * walkthrough), so the solution is never one tab away while they are stuck.
 */
const getProblemById = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  const { id } = req.params;
  const isAdmin = req.user?.role === "ADMIN";

  const problem = await db.problem.findUnique({
    where: UUID.test(id) ? { id } : { slug: id },
    select: {
      ...publicProblemSelect,
      slug: true,
      position: true,
      kind: true,
      signature: true,
      referenceSolutions: isAdmin,
      testCases: {
        where: isAdmin ? undefined : { isSample: true },
        select: { id: true, input: true, output: true, isSample: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!problem) throw new ApiError(StatusCodes.NOT_FOUND, "Problem not found");

  const [solved, failed, total, accepted, prev, next] = await Promise.all([
    db.problemSolved.findUnique({ where: { userId_problemId: { userId, problemId: problem.id } }, select: { solvedAt: true } }),
    db.submission.count({ where: { userId, problemId: problem.id, status: { not: SubmissionStatus.ACCEPTED } } }),
    db.submission.count({ where: { problemId: problem.id } }),
    db.submission.count({ where: { problemId: problem.id, status: SubmissionStatus.ACCEPTED } }),
    problem.position === null
      ? null
      : db.problem.findFirst({ where: { kind: ProblemKind.CODE, position: { lt: problem.position } }, orderBy: { position: "desc" }, select: { id: true, slug: true, title: true } }),
    problem.position === null
      ? null
      : db.problem.findFirst({ where: { kind: ProblemKind.CODE, position: { gt: problem.position } }, orderBy: { position: "asc" }, select: { id: true, slug: true, title: true } }),
  ]);

  const unlockAfter = config.tutor.solutionUnlockFailedAttempts;
  const editorialUnlocked = isAdmin || Boolean(solved) || failed >= unlockAfter;

  res.status(StatusCodes.OK).json(
    new ApiResponse(StatusCodes.OK, "Problem fetched successfully", {
      ...problem,
      editorial: editorialUnlocked ? problem.editorial : null,
      hasEditorial: Boolean(problem.editorial),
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

const updateProblem = asyncHandler(async (req: authRequest, res: Response) => {
  const { id } = req.params;
  const existing = await db.problem.findUnique({
    where: { id },
    select: { id: true, referenceSolutions: true, testCases: { select: { input: true, output: true } } },
  });
  if (!existing) throw new ApiError(StatusCodes.NOT_FOUND, "Problem not found");

  const { testCases, ...fields } = handleZodError(validateUpdatedData(req.body));
  assertLanguagesSupported(fields.codeSnippets, fields.referenceSolutions);

  // Whenever tests or solutions change, re-verify the combination that will be live.
  if (testCases || fields.referenceSolutions) {
    const solutions = fields.referenceSolutions ?? (existing.referenceSolutions as Record<string, string>);
    await verifyReferenceSolutions(solutions, testCases ?? existing.testCases);
  }

  const problem = await db.$transaction(async (tx) => {
    if (testCases) {
      await tx.testCase.deleteMany({ where: { problemId: id } });
      await tx.testCase.createMany({ data: withSampleFlags(testCases).map((t) => ({ ...t, problemId: id })) });
    }
    return tx.problem.update({ where: { id }, data: fields, include: { testCases: true } });
  });

  res.status(StatusCodes.OK).json(new ApiResponse(StatusCodes.OK, "Problem updated successfully", problem));
});

/** The problem list with the caller's status and global acceptance, in catalog order. */
const getAllProblems = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  const [problems, totals, accepted, solved, attempted] = await Promise.all([
    db.problem.findMany({
      where: { kind: ProblemKind.CODE }, // SQL problems live in the SQL lab
      select: { id: true, slug: true, title: true, difficulty: true, tags: true, position: true, createdAt: true },
      orderBy: [{ position: { sort: "asc", nulls: "last" } }, { createdAt: "asc" }],
    }),
    db.submission.groupBy({ by: ["problemId"], _count: { _all: true } }),
    db.submission.groupBy({ by: ["problemId"], where: { status: SubmissionStatus.ACCEPTED }, _count: { _all: true } }),
    db.problemSolved.findMany({ where: { userId }, select: { problemId: true } }),
    db.submission.findMany({ where: { userId }, distinct: ["problemId"], select: { problemId: true } }),
  ]);

  const totalBy = new Map(totals.map((t) => [t.problemId, t._count._all]));
  const acceptedBy = new Map(accepted.map((t) => [t.problemId, t._count._all]));
  const solvedSet = new Set(solved.map((s) => s.problemId));
  const attemptedSet = new Set(attempted.map((s) => s.problemId));

  const list = problems.map((p) => {
    const total = totalBy.get(p.id) ?? 0;
    return {
      ...p,
      submissions: total,
      acceptanceRate: total ? Math.round(((acceptedBy.get(p.id) ?? 0) / total) * 1000) / 10 : null,
      status: solvedSet.has(p.id) ? "SOLVED" : attemptedSet.has(p.id) ? "ATTEMPTED" : null,
    };
  });
  res.status(StatusCodes.OK).json(new ApiResponse(StatusCodes.OK, "Problems fetched successfully", list));
});

const getAllProblemsSolvedByUser = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  const problems = await db.problem.findMany({
    where: { solvedBy: { some: { userId } } },
    select: {
      id: true,
      slug: true,
      title: true,
      difficulty: true,
      tags: true,
      kind: true,
      solvedBy: { where: { userId }, select: { userId: true, solvedAt: true } },
    },
    orderBy: [{ position: { sort: "asc", nulls: "last" } }, { createdAt: "asc" }],
  });
  res.status(StatusCodes.OK).json(new ApiResponse(StatusCodes.OK, "Problems fetched successfully", problems));
});

const deleteProblem = asyncHandler(async (req: authRequest, res: Response) => {
  const { id } = req.params;
  const existing = await db.problem.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new ApiError(StatusCodes.NOT_FOUND, "Problem not found");

  await db.problem.delete({ where: { id } });
  res.status(StatusCodes.OK).json(new ApiResponse(StatusCodes.OK, "Problem deleted successfully"));
});

export { createProblem, getProblemById, updateProblem, getAllProblems, getAllProblemsSolvedByUser, deleteProblem };

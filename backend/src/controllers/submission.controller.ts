import { Response } from "express";
import { StatusCodes } from "http-status-codes";
import { authRequest } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { ApiResponse } from "../utils/apiResponse";
import { assertAuthenticated } from "../utils/auth";
import { validateOrThrow } from "../utils/validation";
import { validateSubmission, validateSubmissionQuery } from "../validations/submission.validation";
import { getLanguage } from "../libs/codebox.lib";
import { db } from "../libs/db";
import { SubmissionStatus } from "../generated/prisma";
import { aggregateUsage, judge, toPublicResults, verdictFor } from "../services/execution.service";

/** "Submit" runs against every test (sample + hidden) and persists the verdict. */
const submitCode = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  const { sourceCode, language, problemId } = validateOrThrow(
    validateSubmission({ ...req.body, problemId: req.params.problemId })
  );

  const [problem, tests] = await Promise.all([
    db.problem.findUnique({ where: { id: problemId }, select: { signature: true, referenceSolutions: true } }),
    db.testCase.findMany({
      where: { problemId },
      select: { input: true, output: true, isSample: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);
  if (!problem || tests.length === 0) throw new ApiError(StatusCodes.NOT_FOUND, "Problem not found or has no test cases");

  const results = await judge(problem, language, sourceCode, tests);
  const status = verdictFor(results);
  const publicResults = toPublicResults(results, tests);
  const lang = getLanguage(language)!;

  const submission = await db.$transaction(async (tx) => {
    const created = await tx.submission.create({
      data: {
        problemId,
        userId,
        languageId: lang.id,
        languageName: lang.key,
        sourceCode,
        status,
        results: publicResults, // only the redacted view is stored, so it can be served back safely
        ...aggregateUsage(results),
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
    .json(new ApiResponse(StatusCodes.CREATED, status === "ACCEPTED" ? "Accepted" : "Submission recorded", { submission }));
});

const getAllSubmissions = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  const submissions = await db.submission.findMany({
    where: { userId },
    orderBy: { submittedAt: "desc" },
    take: 200,
    select: {
      id: true,
      problemId: true,
      languageName: true,
      status: true,
      runtimeMs: true,
      memoryKb: true,
      submittedAt: true,
      problem: { select: { id: true, title: true, slug: true, difficulty: true } },
    },
  });
  res.status(StatusCodes.OK).json(new ApiResponse(StatusCodes.OK, "Submissions fetched successfully", submissions));
});

const getSubmissionForProblem = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  const { problemId } = validateOrThrow(validateSubmissionQuery({ problemId: req.params.problemId }));
  const submissions = await db.submission.findMany({
    where: { problemId, userId },
    orderBy: { submittedAt: "desc" },
    take: 50,
  });
  res.status(StatusCodes.OK).json(new ApiResponse(StatusCodes.OK, "Submissions fetched successfully", submissions));
});

const getAllSubmissionForProblem = asyncHandler(async (req: authRequest, res: Response) => {
  assertAuthenticated(req);
  const { problemId } = validateOrThrow(validateSubmissionQuery({ problemId: req.params.problemId }));
  const [total, accepted] = await Promise.all([
    db.submission.count({ where: { problemId } }),
    db.submission.count({ where: { problemId, status: SubmissionStatus.ACCEPTED } }),
  ]);
  res.status(StatusCodes.OK).json(
    new ApiResponse(StatusCodes.OK, "Submission count fetched successfully", {
      submissions: total,
      accepted,
      acceptanceRate: total ? Math.round((accepted / total) * 1000) / 10 : null,
    })
  );
});

export { submitCode, getAllSubmissions, getSubmissionForProblem, getAllSubmissionForProblem };

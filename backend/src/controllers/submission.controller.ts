import { NextFunction, Response } from "express";
import { authRequest } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { StatusCodes } from "http-status-codes";
import {
  getJudge0LanguageId,
  getTestCasesByProblemId,
  verifyRefSolutions,
} from "../libs/judge0.lib";
import { ApiResponse } from "../utils/apiResponse";
import { JsonValue } from "@prisma/client/runtime/library";
import { Judge0Result } from "../types/judge0.types";
import { SubmissionStatus } from "../generated/prisma";
import { db } from "../libs/db";
import { handleZodError } from "../utils/handleZodError";
import {
  validateSubmission,
  validateSubmissionQuery,
} from "../validations/submission.validation";
import { z } from "zod";

const assertAuthenticated = (req: authRequest) => {
  const userId = req.user?.id;
  if (!userId)
    throw new ApiError(StatusCodes.UNAUTHORIZED, "User not authenticated");
  return userId;
};

function validateOrThrow<T>(result: z.SafeParseReturnType<any, T>): T {
  if (!result.success) return handleZodError(result);
  return result.data;
}

type TestCase = {
  input: JsonValue;
  output: JsonValue;
};
const buildTestCases = async (
  stdin: any,
  expectedOutput: any,
  problemId: string
): Promise<TestCase[]> => {
  if (stdin && expectedOutput) {
    return [{ input: stdin, output: expectedOutput }];
  }
  const cases = await getTestCasesByProblemId(problemId);
  if (!cases || cases.length === 0) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Test cases related to this problem not found");
  }
  return cases;
};

const submitCode = asyncHandler(
  async (req: authRequest, res: Response): Promise<any> => {
    const userId = assertAuthenticated(req);
    const { sourceCode, language, problemId } = validateOrThrow(
      validateSubmission({
        sourceCode: req.body.sourceCode,
        language: req.body.language,
        problemId: req.params.problemId,
        userId,
      })
    );
    const problem = await db.problem.findUnique({
      where: { id: problemId },
    });

    if (!problem) {
      throw new ApiError(StatusCodes.NOT_FOUND, "Problem does not exist");
    }

    const { stdin, expectedOutput } = req.body;

    const testCase = await buildTestCases(stdin, expectedOutput, problemId);

    try {
      const referenceSolutions: Record<string, string> = {
        [language]: sourceCode,
      };

      let results: Judge0Result[];
      try {
        results = await verifyRefSolutions(referenceSolutions, testCase);
      } catch (err: any) {
        throw new ApiError(
          StatusCodes.INTERNAL_SERVER_ERROR,
          "Error running code",
          err
        );
      }

      const totalTime = results.reduce<number>(
        (sum, r) => sum + Number(r.time),
        0
      );
      const totalMemory = results.reduce<number>(
        (sum, r) => sum + Number(r.memory),
        0
      );

      const passedCount = results.filter((r) => r.status.id === 3).length;
      const status =
        passedCount === testCase.length
          ? SubmissionStatus.ACCEPTED
          : SubmissionStatus.WRONG_ANSWER;

      const avgRuntimeMs = results.length > 0 ? totalTime / results.length : 0;
      const avgMemoryKb = results.length > 0 ? totalMemory / results.length : 0;

      await db.$transaction(async (db) => {
        await db.submission.create({
          data: {
            problemId,
            userId,
            languageId: getJudge0LanguageId(language),
            languageName: language,
            sourceCode,
            status,
            results: results,
            runtimeMs: avgRuntimeMs,
            memoryKb: avgMemoryKb,
          },
        });

        if (status === SubmissionStatus.ACCEPTED) {
          // avoid duplicate solves
          await db.problemSolved.upsert({
            where: { userId_problemId: { userId, problemId } },
            create: { userId, problemId },
            update: {},
          });
        }
      });

      return res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse(StatusCodes.OK, "Submission recorded successfully")
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error submitting code",
        error
      );
    }
  }
);

const getAllSubmissions = asyncHandler(
  async (req: authRequest, res: Response): Promise<any> => {
    try {
      const userId = assertAuthenticated(req);
      const submissions = await db.submission.findMany({
        where: {
          userId,
        },
      });

      return res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse(
            StatusCodes.OK,
            "Submissions fetched successfully",
            submissions
          )
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error getting submissions",
        error
      );
    }
  }
);

const getSubmissionForProblem = asyncHandler(
  async (req: authRequest, res: Response): Promise<any> => {
    try {
      const { problemId } = req.params;
      const userId = assertAuthenticated(req);

      handleZodError(validateSubmissionQuery({ problemId }));
      const problem = await db.problem.findUnique({
        where: { id: problemId },
      });

      if (!problem) {
        throw new ApiError(StatusCodes.NOT_FOUND, "Problem does not exist");
      }

      const submissions = await db.submission.findMany({
        where: {
          problemId,
          userId,
        },
      });

      return res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse(
            StatusCodes.OK,
            `Submissions for problem:${problemId} fetched successfully`,
            submissions
          )
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error getting submissions",
        error
      );
    }
  }
);

const getAllSubmissionForProblem = asyncHandler(
  async (req: authRequest, res: Response): Promise<any> => {
    try {
      const { problemId } = req.params;
      assertAuthenticated(req);
      handleZodError(validateSubmissionQuery({ problemId }));
      const problem = await db.problem.findUnique({
        where: { id: problemId },
      });

      if (!problem) {
        throw new ApiError(StatusCodes.NOT_FOUND, "Problem does not exist");
      }

      const submissions = await db.submission.count({
        where: {
          problemId,
        },
      });

      return res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse(
            StatusCodes.OK,
            `Submissions for problem:${problemId} fetched successfully`,
            { submissions }
          )
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error getting submissions",
        error
      );
    }
  }
);

export {
  submitCode,
  getAllSubmissions,
  getSubmissionForProblem,
  getAllSubmissionForProblem,
};

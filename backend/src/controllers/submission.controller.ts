import { NextFunction, Response } from "express";
import { authRequest } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { StatusCodes } from "http-status-codes";
import {
  getJudge0LanguageId,
  getLanguageName,
  getTestCasesByProblemId,
  verifyRefSolutions,
} from "../libs/judge0.lib";
import { ApiResponse } from "../utils/apiResponse";
import { JsonValue } from "@prisma/client/runtime/library";
import { Judge0Result } from "../types/judge0.types";
import { SubmissionStatus } from "../generated/prisma";
import { db } from "../libs/db";

const submitCode = asyncHandler(
  async (req: authRequest, res: Response): Promise<any> => {
    const { problemId } = req.params;
    const { sourceCode, language, stdin, expectedOutput } = req.body;
    const userId = req.user?.id;

    if (!problemId || !sourceCode || !language || !userId) {
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        "Missing required fields: problemId, sourceCode, language, or userId."
      );
    }

    type TestCase = {
      input: JsonValue;
      output: JsonValue;
    };
    let testCase: TestCase[] = [];

    if (stdin && expectedOutput) {
      testCase = [{ input: stdin, output: expectedOutput }];
    } else {
      testCase = await getTestCasesByProblemId(problemId);
      if (!testCase || testCase.length === 0) {
        return res
          .status(404)
          .json(
            new ApiResponse(404, "Test cases related to this problem not found")
          );
      }
    }

    try {
      const referenceSolutions: Record<string, string> = {
        [language]: sourceCode,
      };

      let results: Judge0Result[];
      results = await verifyRefSolutions(referenceSolutions, testCase);
      try {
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
        .status(200)
        .json(new ApiResponse(200, "Submission recorded successfully"));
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
  async (req: authRequest, res: Response, next: NextFunction): Promise<any> => {
    try {
      const userId = req.user?.id;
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
  async (req: authRequest, res: Response, next: NextFunction): Promise<any> => {
  try {
    const { problemId } = req.params;
    const userId = req.user?.id;

    if (!problemId || !userId) {
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        "Missing required fields: problemId or userId."
      );
    }

    const submission = await db.submission.findMany({
      where:{
        problemId,
        userId
      }
    });

    return res.status(StatusCodes.OK).json({
      status: StatusCodes.OK,
      message: `Submissions for problem:${problemId} fetched successfully`,
      data: {
        submission
      }
    })
  } catch (error) {
    throw new ApiError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Error getting submissions",
      error
    )
  }
})

const getAllSubmissionForProblem = asyncHandler(
  async (req: authRequest, res: Response, next: NextFunction): Promise<any> => {
  try {
    const { problemId } = req.params;
    const submissions = await db.submission.count({
      where: {
        problemId
      }
    });

    return res.status(StatusCodes.OK).json({
      status: StatusCodes.OK,
      message: `Submissions for problem:${problemId} fetched successfully`,
      data: {
        submissions
      }
    })
  } catch (error) {
    throw new ApiError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Error getting submissions",
      error
    )
  }
}) 

export { submitCode, getAllSubmissions, getSubmissionForProblem, getAllSubmissionForProblem };

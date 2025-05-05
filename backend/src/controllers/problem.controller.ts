import { db } from "../libs/db";
import { Request, Response } from "express";
import { ApiError } from "../utils/apiError";
import { asyncHandler } from "../utils/asyncHandler";
import { StatusCodes } from "http-status-codes";
import { validateProblemData } from "../validations/problem.validation";
import { handleZodError } from "../utils/handleZodError";
import { authRequest } from "../middlewares/authMiddleware";
import {
  getJudge0LanguageId,
  pollBatchResults,
  submitBatch,
} from "../libs/judge0.lib";
import { Judge0Submission } from "../types/judge0.types";
import { ApiResponse } from "../utils/apiResponse";

type TestCase = {
  input: string;
  output: string;
};

const createProblem = asyncHandler(
  async (req: authRequest, res: Response): Promise<any> => {
    const {
      title,
      description,
      difficulty,
      tags,
      examples,
      constraints,
      testcases,
      codeSnippets,
      referenceSolutions,
    } = handleZodError(validateProblemData(req.body));

    if (req.user?.role !== "ADMIN") {
      throw new ApiError(StatusCodes.FORBIDDEN, "Forbidden");
    }

    try {
      for (const [language, solutionCode] of Object.entries(
        referenceSolutions
      )) {
        const languageId = getJudge0LanguageId(language);
        if (!languageId) {
          throw new ApiError(
            StatusCodes.BAD_REQUEST,
            `Invalid language: ${language}`
          );
        }

        const submissions: Judge0Submission[] = (testcases as TestCase[]).map(
          ({ input, output }) => ({
            source_code: solutionCode as string,
            language_id: languageId,
            stdin: input,
            expected_output: output,
          })
        );
        const submissionResults = await submitBatch(submissions);
        const tokens = submissionResults.map((res) => res.token);

        const results = await pollBatchResults(tokens);
        for (let i = 0; i < results.length; i++) {
          const result = results[i];
          if (result.status.id !== 3) {
            throw new ApiError(
              StatusCodes.BAD_REQUEST,
              `Validation failed for ${language} on input: ${submissions[i].stdin}`,
              result
            );
          }
        }
      }

      const newProblem = await db.problem.create({
        data: {
          title,
          description,
          difficulty,
          tags,
          examples,
          constraints,
          testcases,
          codeSnippets,
          referenceSolutions,
          userId: req.user.id,
        },
      });

      return res
        .status(StatusCodes.CREATED)
        .json(
          new ApiResponse(
            StatusCodes.CREATED,
            "Problem created successfully",
            newProblem
          )
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error creating problem",
        error
      );
    }
  }
);

const getProblemById = asyncHandler(
  async (req: authRequest, res: Response): Promise<any> => {
    const { id } = req.params;
    if (!id) {
      throw new ApiError(StatusCodes.BAD_REQUEST, "Problem ID is required");
    }
    try {
      const problem = await db.problem.findUnique({
        where: { id },
      });

      if (!problem) {
        return res
          .status(StatusCodes.NOT_FOUND)
          .json(new ApiResponse(StatusCodes.NOT_FOUND, "Problem not found"));
      }

      return res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse(
            StatusCodes.OK,
            "Problem fetched successfully",
            problem
          )
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error fetching problem",
        error
      );
    }
  }
);

export { createProblem, getProblemById };

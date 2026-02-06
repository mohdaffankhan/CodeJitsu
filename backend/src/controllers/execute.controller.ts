import { Response } from "express";
import { authRequest } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";
import { StatusCodes } from "http-status-codes";
import { ApiError } from "../utils/apiError";
import {
  getTestCasesByProblemId,
  verifyRefSolutions,
} from "../libs/judge0.lib";
import { ApiResponse } from "../utils/apiResponse";
import { JsonValue } from "@prisma/client/runtime/library";

const runCode = asyncHandler(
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
      testCase = [{ input: stdin, output: expectedOutput}];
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
        const solutionCode: Record<string, string> = {
            [language]: sourceCode,
          };
        const results = await verifyRefSolutions(solutionCode, testCase);
        return res.status(200).json(new ApiResponse(200, "Code executed successfully", results));
    } catch (error) {
        throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, "Error running code", error);
    }
  }
);

export { runCode };
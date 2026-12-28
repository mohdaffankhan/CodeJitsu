import { Response } from "express";
import { StatusCodes } from "http-status-codes";
import { authRequest } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { ApiResponse } from "../utils/apiResponse";
import { assertAuthenticated } from "../utils/auth";
import { validateOrThrow } from "../utils/validation";
import { validateRun } from "../validations/submission.validation";
import { db } from "../libs/db";
import { parseSignature } from "../problems/signature";
import {
  expectedOutputsFor,
  judge,
  parseCustomInput,
  StoredTestCase,
  toPublicResults,
  verdictFor,
} from "../services/execution.service";

/**
 * "Run" executes against the sample tests, or against custom inputs typed in the
 * console. Custom inputs get their expected output from the reference solution.
 * Nothing is persisted.
 */
const runCode = asyncHandler(async (req: authRequest, res: Response) => {
  assertAuthenticated(req);
  const { problemId, sourceCode, language, stdin, inputs, expectedOutput } = validateOrThrow(
    validateRun({ ...req.body, problemId: req.params.problemId })
  );

  const problem = await db.problem.findUnique({
    where: { id: problemId },
    select: { signature: true, referenceSolutions: true },
  });
  if (!problem) throw new ApiError(StatusCodes.NOT_FOUND, "Problem not found");
  const sig = parseSignature(problem.signature);

  let tests: StoredTestCase[];
  if (sig && inputs?.length) {
    const normalised = inputs.map((raw) => parseCustomInput(sig, raw));
    const expected = await expectedOutputsFor(problem, normalised);
    tests = normalised.map((input, i) => ({ input, output: expected[i], isSample: true }));
  } else if (!sig && stdin !== undefined) {
    tests = [{ input: stdin, output: expectedOutput ?? "", isSample: true }];
  } else {
    tests = await db.testCase.findMany({
      where: { problemId, isSample: true },
      select: { input: true, output: true, isSample: true },
      orderBy: { createdAt: "asc" },
    });
    if (tests.length === 0) throw new ApiError(StatusCodes.NOT_FOUND, "No sample test cases for this problem");
  }

  const results = await judge(problem, language, sourceCode, tests);
  res.status(StatusCodes.OK).json(
    new ApiResponse(StatusCodes.OK, "Code executed", {
      status: verdictFor(results),
      results: toPublicResults(results, tests),
    })
  );
});

export { runCode };

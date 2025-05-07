import axios from "axios";
import { Judge0Result, Judge0Submission } from "../types/judge0.types";
import { config } from "../config/config";
import { ApiError } from "../utils/apiError";
import { StatusCodes } from "http-status-codes";
import { TestCase } from "../generated/prisma";
import { db } from "./db";

export function getJudge0LanguageId(language: string): number {
  const languageMap = {
    PYTHON: 71,
    JAVASCRIPT: 63,
    JAVA: 62,
    CPP: 54,
    GO: 60,
  } as const;

  const upper = language.toUpperCase();
  return languageMap[upper as keyof typeof languageMap];
}

export function getLanguageName(languageId: number):string {
  const LANGUAGE_NAMES = {
    74: "TypeScript",
    63: "JavaScript",
    71: "Python",
    62: "Java",
  };
  return LANGUAGE_NAMES[languageId as keyof typeof LANGUAGE_NAMES] || "Unknown";
}

export async function submitBatch(
  submissions: Judge0Submission[]
): Promise<{ token: string }[]> {
  const { data } = await axios.post(
    `${config.judge0url}/submissions/batch?base64_encoded=false`,
    { submissions }
  );
  console.log("Batch submission response:", data);
  return data; // should return an array of { token }
}

export const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export async function pollBatchResults(tokens: string[]): Promise<any[]> {
  const { data } = await axios.get(
    `${config.judge0url}/submissions/batch?tokens=${tokens.join(
      ","
    )}&base64_encoded=false`
  );
  const results: Judge0Result[] = data.submissions;
  console.log("Batch result response:", results);

  const isAllDone = results.every(
    (r) => r.status.id !== 1 && r.status.id !== 2
  );
  if (isAllDone) return results;

  await sleep(1000); // Wait before polling again
  return pollBatchResults(tokens); // Recursively poll until all results are done
}

export async function verifyRefSolutions(
  referenceSolutions: Record<string, string>,
  testcases: object[]
):Promise<any> {
  for (const [language, solutionCode] of Object.entries(referenceSolutions)) {
    const languageId = getJudge0LanguageId(language);
    if (!languageId) {
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        `Invalid language: ${language}`
      );
    }

    const submissions: Judge0Submission[] = (testcases as TestCase[]).map(
      ({ input, output }) => ({
        source_code: solutionCode,
        language_id: languageId,
        stdin: typeof input === "string" ? input : JSON.stringify(input),
        expected_output:
          typeof output === "string" ? output : JSON.stringify(output),
      })
    );

    // console.log("Submissions:", submissions);
    const submissionResults = await submitBatch(submissions);
    // console.log("Submission results:", submissionResults);
    const tokens = submissionResults.map((res) => res.token);
    // console.log("Tokens:", tokens);

    const results = await pollBatchResults(tokens);
    console.log("Results:", results);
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
    return results
  }
}

export const getTestCasesByProblemId = async (problemId: string) => {
  const testCases = await db.testCase.findMany({
    where:{
      problemId
    }
  })
  return testCases
}

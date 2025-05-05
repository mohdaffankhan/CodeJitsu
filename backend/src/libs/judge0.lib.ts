import axios from "axios";
import { Judge0Result, Judge0Submission } from "../types/judge0.types";
import { config } from "../config/config";
import { ApiError } from "../utils/apiError";
import { StatusCodes } from "http-status-codes";

export function getJudge0LanguageId(language: string): number | undefined {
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

export async function submitBatch( submissions: Judge0Submission[] ): Promise<{ token: string }[]> {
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

type TestCase = {
  input: string;
  output: string;
};

export async function verifyRefSolutions(referenceSolutions:{key: string, value: string}, testcases: object[]) {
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
}

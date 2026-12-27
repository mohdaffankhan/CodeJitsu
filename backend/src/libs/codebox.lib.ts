import axios, { AxiosInstance } from "axios";
import { StatusCodes } from "http-status-codes";
import { config } from "../config/config";
import { ApiError } from "../utils/apiError";
import { CodeboxResult, CodeboxSubmission, ExecutionResult, TestInput } from "../types/codebox.types";

/**
 * Client for Codebox (https://github.com/hiteshchoudhary/Codebox), a self-hosted,
 * Judge0-compatible execution engine. Only the endpoints we need are wrapped.
 */

// Language IDs follow the Judge0 numbering Codebox implements.
export const LANGUAGES = {
  PYTHON: { id: 71, label: "Python" },
  JAVASCRIPT: { id: 63, label: "JavaScript" },
  TYPESCRIPT: { id: 74, label: "TypeScript" },
  JAVA: { id: 62, label: "Java" },
  CPP: { id: 54, label: "C++" },
  C: { id: 50, label: "C" },
} as const;

export type LanguageKey = keyof typeof LANGUAGES;
export const SUPPORTED_LANGUAGES = Object.keys(LANGUAGES) as LanguageKey[];

export function getLanguage(language: string) {
  const key = language.toUpperCase() as LanguageKey;
  return LANGUAGES[key] ? { key, ...LANGUAGES[key] } : null;
}

// Judge0/Codebox status ids
export const STATUS = {
  IN_QUEUE: 1,
  PROCESSING: 2,
  ACCEPTED: 3,
  WRONG_ANSWER: 4,
  TIME_LIMIT_EXCEEDED: 5,
  COMPILATION_ERROR: 6,
} as const;

const BATCH_LIMIT = 20; // Codebox rejects batches larger than 20

let client: AxiosInstance | null = null;
function http(): AxiosInstance {
  if (!client) {
    client = axios.create({
      baseURL: config.codebox.url,
      timeout: 15_000,
      headers: config.codebox.authToken ? { "X-Auth-Token": config.codebox.authToken } : {},
    });
  }
  return client;
}

const toText = (value: unknown): string => (typeof value === "string" ? value : JSON.stringify(value));

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Retries rate-limited (429) and briefly unavailable (503) calls, honouring Retry-After up to 5s. */
async function withRetry<T>(call: () => Promise<T>, attempts = 4): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await call();
    } catch (err) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      if (i >= attempts || (status !== 429 && status !== 503)) throw err;
      const data = axios.isAxiosError(err) ? (err.response?.data as { retryAfter?: number } | undefined) : undefined;
      const header = axios.isAxiosError(err) ? Number(err.response?.headers?.["retry-after"]) : NaN;
      const seconds = data?.retryAfter ?? (Number.isFinite(header) ? header : i);
      await sleep(Math.min(5_000, Math.max(250, seconds * 1000)));
    }
  }
}

async function submitBatch(submissions: CodeboxSubmission[]): Promise<string[]> {
  const { data } = await withRetry(() =>
    http().post<{ token: string }[]>("/submissions/batch?base64_encoded=false", { submissions })
  );
  return data.map((d) => d.token);
}

/** Polls with exponential backoff and a hard deadline instead of unbounded recursion. */
async function pollBatch(tokens: string[]): Promise<CodeboxResult[]> {
  const deadline = Date.now() + config.codebox.pollTimeoutMs;
  let delay = 150;
  while (Date.now() < deadline) {
    const { data } = await withRetry(() =>
      http().get<{ submissions: CodeboxResult[] }>("/submissions/batch", {
        params: {
          tokens: tokens.join(","),
          base64_encoded: false,
          fields: "token,stdout,stderr,compile_output,message,status,time,memory",
        },
      })
    );
    const results = data.submissions;
    const done = results.every((r) => r && r.status && r.status.id > STATUS.PROCESSING);
    if (done) return results;
    await sleep(delay);
    delay = Math.min(delay * 2, 1_500);
  }
  throw new ApiError(StatusCodes.GATEWAY_TIMEOUT, "Code execution timed out");
}

/** Normalises output the same way most judges do: trailing whitespace per line is ignored. */
export function normalizeOutput(text: string | null | undefined): string {
  return (text ?? "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();
}

/**
 * Runs `sourceCode` against each test and returns one normalised result per test,
 * in input order. Throws ApiError only for infrastructure failures, never for
 * wrong answers or errors in the user's code.
 */
export async function runTests(
  sourceCode: string,
  language: string,
  tests: TestInput[]
): Promise<ExecutionResult[]> {
  const lang = getLanguage(language);
  if (!lang) throw new ApiError(StatusCodes.BAD_REQUEST, `Unsupported language: ${language}`);
  if (tests.length === 0) return [];

  const submissions: CodeboxSubmission[] = tests.map((t) => ({
    source_code: sourceCode,
    language_id: lang.id,
    stdin: toText(t.input),
    expected_output: toText(t.output),
  }));

  const raw: CodeboxResult[] = [];
  try {
    for (let i = 0; i < submissions.length; i += BATCH_LIMIT) {
      const tokens = await submitBatch(submissions.slice(i, i + BATCH_LIMIT));
      raw.push(...(await pollBatch(tokens)));
    }
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(StatusCodes.BAD_GATEWAY, "Code execution service unavailable", err);
  }

  return raw.map((r, i) => {
    const expected = normalizeOutput(submissions[i].expected_output);
    const stdout = normalizeOutput(r.stdout);
    // Trust our own comparison for accepted/wrong-answer; keep engine verdicts for errors.
    const engineError = r.status.id > STATUS.WRONG_ANSWER;
    const passed = !engineError && stdout === expected;
    return {
      index: i,
      passed,
      statusId: engineError ? r.status.id : passed ? STATUS.ACCEPTED : STATUS.WRONG_ANSWER,
      status: engineError ? r.status.description : passed ? "Accepted" : "Wrong Answer",
      stdout: r.stdout ?? null,
      stderr: r.stderr ?? null,
      compileOutput: r.compile_output ?? null,
      timeSec: r.time ? Number(r.time) : null,
      memoryKb: typeof r.memory === "number" ? r.memory : r.memory ? Number(r.memory) : null,
    };
  });
}

/** Verifies every reference solution passes every test case (used when authoring problems). */
export async function verifyReferenceSolutions(
  referenceSolutions: Record<string, string>,
  tests: TestInput[]
): Promise<void> {
  for (const [language, code] of Object.entries(referenceSolutions)) {
    const results = await runTests(code, language, tests);
    const failed = results.find((r) => !r.passed);
    if (failed) {
      throw new ApiError(
        StatusCodes.UNPROCESSABLE_ENTITY,
        `Reference solution for ${language} failed test case #${failed.index + 1} (${failed.status})`,
        [failed.compileOutput ?? failed.stderr ?? `stdout: ${failed.stdout ?? ""}`]
      );
    }
  }
}

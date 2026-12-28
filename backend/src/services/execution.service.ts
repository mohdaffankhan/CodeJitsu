import { StatusCodes } from "http-status-codes";
import { ApiError } from "../utils/apiError";
import { runTests } from "../libs/codebox.lib";
import { buildProgram, CODE_LANGUAGES, CodeLanguage, remapLineNumbers } from "../problems/codegen";
import { parseSignature, Signature } from "../problems/signature";
import { SubmissionStatus } from "../generated/prisma";
import { STATUS } from "../libs/codebox.lib";
import { ExecutionResult, PublicTestResult } from "../types/codebox.types";

export type StoredTestCase = { input: unknown; output: unknown; isSample: boolean };

const toText = (value: unknown) => (typeof value === "string" ? value : JSON.stringify(value));

/** Strips everything about hidden tests except whether they passed and their resource usage. */
export function toPublicResults(results: ExecutionResult[], tests: StoredTestCase[]): PublicTestResult[] {
  return results.map((r) => {
    const test = tests[r.index];
    if (test?.isSample) {
      return { ...r, hidden: false, input: toText(test.input), expected: toText(test.output) };
    }
    const { stdout: _stdout, stderr: _stderr, ...rest } = r;
    // Compile errors are about the user's code, not the test, so they are safe to show.
    return { ...rest, stderr: null, hidden: true };
  });
}

/** Overall verdict: the first failing test decides, compile errors trump everything. */
export function verdictFor(results: ExecutionResult[]): SubmissionStatus {
  if (results.some((r) => r.statusId === STATUS.COMPILATION_ERROR)) return SubmissionStatus.COMPILE_ERROR;
  const firstFail = results.find((r) => !r.passed);
  if (!firstFail) return SubmissionStatus.ACCEPTED;
  if (firstFail.statusId === STATUS.WRONG_ANSWER) return SubmissionStatus.WRONG_ANSWER;
  if (firstFail.statusId === STATUS.TIME_LIMIT_EXCEEDED) return SubmissionStatus.TIME_LIMIT_EXCEEDED;
  return SubmissionStatus.RUNTIME_ERROR;
}

export function aggregateUsage(results: ExecutionResult[]) {
  const times = results.map((r) => r.timeSec).filter((t): t is number => t !== null && !Number.isNaN(t));
  const mems = results.map((r) => r.memoryKb).filter((m): m is number => m !== null && !Number.isNaN(m));
  return {
    runtimeMs: times.length ? Math.round((Math.max(...times) || 0) * 1000) : null,
    memoryKb: mems.length ? Math.round(Math.max(...mems)) : null,
  };
}

// ─── Signature problems: wrap student code with the generated driver ─────────


export type JudgeableProblem = { signature: unknown; referenceSolutions: unknown };

export function isCodeLanguage(language: string): language is CodeLanguage {
  return (CODE_LANGUAGES as string[]).includes(language);
}

/**
 * Runs code for a problem. Catalog problems (with a signature) get the hidden
 * driver appended and error line numbers mapped back to the editor; legacy
 * problems run the source as-is against raw stdin.
 */
export async function judge(
  problem: JudgeableProblem,
  language: string,
  code: string,
  tests: StoredTestCase[]
): Promise<ExecutionResult[]> {
  const sig = parseSignature(problem.signature);
  if (!sig) return runTests(code, language, tests);
  if (!isCodeLanguage(language)) {
    throw new ApiError(StatusCodes.BAD_REQUEST, `This problem supports ${CODE_LANGUAGES.join(", ")}`);
  }
  const { source, lineOffset } = buildProgram(sig, language, code);
  const results = await runTests(source, language, tests);
  return results.map((r) => ({
    ...r,
    stderr: remapLineNumbers(r.stderr, language, lineOffset),
    compileOutput: remapLineNumbers(r.compileOutput, language, lineOffset),
  }));
}

/** Validates a custom console input: one JSON value per line, one line per argument. */
export function parseCustomInput(sig: Signature, raw: string): string {
  const lines = raw.split(/\r?\n/).filter((l) => l.trim());
  const expected = sig.kind === "function" ? sig.params.length : 2;
  if (lines.length !== expected) {
    throw new ApiError(StatusCodes.BAD_REQUEST, `Custom input needs ${expected} line(s), one JSON value per argument`);
  }
  lines.forEach((line, i) => {
    try {
      JSON.parse(line);
    } catch {
      throw new ApiError(StatusCodes.BAD_REQUEST, `Custom input line ${i + 1} is not valid JSON`);
    }
  });
  return lines.join("\n");
}

/**
 * Expected outputs for custom inputs come from running the reference solution
 * (Python when available: no compile step) on the same inputs.
 */
export async function expectedOutputsFor(problem: JudgeableProblem, inputs: string[]): Promise<string[]> {
  const refs = (problem.referenceSolutions ?? {}) as Record<string, string>;
  const language = refs.PYTHON ? "PYTHON" : Object.keys(refs).find(isCodeLanguage);
  if (!language) throw new ApiError(StatusCodes.BAD_REQUEST, "Custom input is not available for this problem");
  const results = await judge(problem, language, refs[language], inputs.map((input) => ({ input, output: "", isSample: true })));
  return results.map((r, i) => {
    if (r.statusId > 4) {
      const reason = (r.stderr || r.compileOutput || r.status).trim().split("\n").pop();
      throw new ApiError(StatusCodes.BAD_REQUEST, `Custom input #${i + 1} is outside this problem's constraints (${reason})`);
    }
    return (r.stdout ?? "").trim();
  });
}

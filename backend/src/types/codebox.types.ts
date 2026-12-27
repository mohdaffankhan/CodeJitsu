export type CodeboxSubmission = {
  source_code: string;
  language_id: number;
  stdin: string;
  expected_output: string;
};

export type CodeboxResult = {
  token: string;
  stdout?: string | null;
  stderr?: string | null;
  compile_output?: string | null;
  message?: string | null;
  time?: string | null;
  memory?: number | string | null;
  status: { id: number; description: string };
};

export type TestInput = { input: unknown; output: unknown };

/** Normalised per-test result used across the API and persisted on submissions. */
export type ExecutionResult = {
  index: number;
  passed: boolean;
  statusId: number;
  status: string;
  stdout: string | null;
  stderr: string | null;
  compileOutput: string | null;
  timeSec: number | null;
  memoryKb: number | null;
};

/** What the client is allowed to see for a test; hidden tests never expose data. */
export type PublicTestResult = Omit<ExecutionResult, "stdout"> & {
  hidden: boolean;
  input?: string;
  expected?: string;
  stdout?: string | null;
};

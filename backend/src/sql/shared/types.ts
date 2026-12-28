import type { ResultSet } from "./compare";
import type { SqlMode } from "./policy";

/** One dataset a SQL problem is graded on. The first one is the visible sample. */
export type SqlDataset = {
  /** Self-contained SQL: schema + rows. */
  setup: string;
  /** Expected output (query mode) and/or expected end state (mutation mode). */
  expected: { output?: ResultSet; checks?: ResultSet[] };
};

/** Stored in Problem.sqlSpec. Hidden datasets never leave the server. */
export type SqlSpec = {
  mode: SqlMode;
  ordered: boolean;
  checks: string[];
  database: string | null;
  track: "lesson" | "challenge";
  chapter: string;
  chapterIndex: number;
  chapterDescription: string | null;
  starter: string;
  /** DDL only (no rows), for the tutor and documentation. */
  schema: string;
  datasets: SqlDataset[];
};

/** What the browser receives: the spec without hidden datasets. */
export type PublicSqlSpec = Omit<SqlSpec, "datasets"> & {
  sample: SqlDataset;
  hiddenDatasets: number;
};

export type SqlDatasetVerdict = {
  index: number;
  hidden: boolean;
  passed: boolean;
  message: string;
  ms?: number;
};

/** Public, storable result of a SQL submission. */
export type SqlJudgeResult = {
  status: "ACCEPTED" | "WRONG_ANSWER" | "RUNTIME_ERROR" | "TIME_LIMIT_EXCEEDED" | "COMPILE_ERROR";
  message: string;
  datasets: SqlDatasetVerdict[];
  /** Only for a failure on the visible dataset: the two results to diff. */
  sampleDiff?: { expected: ResultSet; actual: ResultSet | null; checkIndex?: number };
  error?: { message: string; position?: number; phase: string };
};

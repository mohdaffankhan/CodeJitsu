export type Role = "ADMIN" | "USER";
export type Difficulty = "EASY" | "MEDIUM" | "HARD";
export type Verdict = "ACCEPTED" | "WRONG_ANSWER" | "RUNTIME_ERROR" | "COMPILE_ERROR" | "TIME_LIMIT_EXCEEDED";
export type ProblemStatus = "SOLVED" | "ATTEMPTED" | null;
export type Language = "PYTHON" | "JAVASCRIPT" | "JAVA" | "CPP";

export interface AuthUser {
  id: string;
  name: string | null;
  email: string;
  avatar: string | null;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export type ProblemListItem = {
  id: string;
  slug: string | null;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  position: number | null;
  submissions: number;
  acceptanceRate: number | null;
  status: ProblemStatus;
};

export type Param = { name: string; type: string };
export type Signature =
  | { kind: "function"; name: string; params: Param[]; returns: string; output?: string; compare?: string }
  | { kind: "design"; className: string; constructorParams: Param[]; methods: { name: string; params: Param[]; returns: string }[] };

export type ProblemDetail = {
  id: string;
  slug: string | null;
  title: string;
  description: string;
  difficulty: Difficulty;
  tags: string[];
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  hints: string[];
  editorial: string | null;
  hasEditorial: boolean;
  codeSnippets: Partial<Record<Language, string>>;
  signature: Signature | null;
  testCases: { id: string; input: string; output: string; isSample: boolean }[];
  referenceSolutions?: Partial<Record<Language, string>>;
  progress: {
    solved: boolean;
    solvedAt: string | null;
    failedSubmissions: number;
    editorialUnlocked: boolean;
    attemptsUntilUnlock: number;
  };
  stats: { submissions: number; accepted: number; acceptanceRate: number | null };
  navigation: { prev: ProblemRef | null; next: ProblemRef | null };
};

export type ProblemRef = { id: string; slug: string | null; title: string };

/** Per-test result as returned by the API. Hidden tests never include input/expected/stdout. */
export type TestResult = {
  index: number;
  passed: boolean;
  statusId: number;
  status: string;
  hidden: boolean;
  input?: string;
  expected?: string;
  stdout?: string | null;
  stderr: string | null;
  compileOutput: string | null;
  timeSec: number | null;
  memoryKb: number | null;
};

export type RunResult = { status: Verdict; results: TestResult[] };

export type Submission = {
  id: string;
  problemId: string;
  languageName: string;
  sourceCode?: string;
  status: Verdict;
  results?: TestResult[] | null;
  runtimeMs: number | null;
  memoryKb: number | null;
  submittedAt: string;
  problem?: { id: string; title: string; slug: string | null; difficulty?: Difficulty; kind?: ProblemKind };
};

export type PlaylistSummary = {
  id: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  isOwner: boolean;
  problemCount: number;
  solvedCount: number;
  difficulty: Record<Difficulty, number>;
  problemIds: string[];
  createdAt: string;
  updatedAt: string;
};

export type PlaylistDetail = {
  id: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  isOwner: boolean;
  curator: string | null;
  problems: { id: string; slug: string | null; title: string; difficulty: Difficulty; tags: string[]; status: ProblemStatus; kind?: ProblemKind }[];
  createdAt: string;
  updatedAt: string;
};

export type Belt = {
  name: "White" | "Yellow" | "Orange" | "Green" | "Blue" | "Brown" | "Black";
  index: number;
  solved: number;
  next: { name: string; at: number; remaining: number } | null;
};

export type UserStats = {
  belt: Belt;
  solved: { total: number; byDifficulty: Record<Difficulty, number> };
  problems: { total: number; byDifficulty: Record<Difficulty, number> };
  submissions: { total: number; accepted: number; acceptanceRate: number | null };
  streak: { current: number; longest: number };
  heatmap: { date: string; count: number }[];
  languages: { language: string; accepted: number }[];
  topics: { tag: string; total: number; solved: number }[];
  recentSubmissions: Submission[];
  recentlySolved: { id: string; slug: string | null; title: string; difficulty: Difficulty; kind?: ProblemKind; solvedAt: string }[];
  sql: SqlProgress;
};

// ---- AI tutor ----

export type TutorAction = "HINT" | "DEBUG" | "EXPLAIN_PROBLEM" | "CONCEPT" | "REVIEW" | "SOLUTION" | "CHAT";

export type TutorMessage = {
  id: string;
  role: "USER" | "ASSISTANT";
  action: TutorAction;
  content: string;
  hintLevel?: number | null;
  blocked?: boolean;
  flagged?: boolean;
  /** client-only: message is a notice/blocked/error from the server rather than a model reply */
  variant?: "notice" | "blocked" | "error";
  streaming?: boolean;
};

export type TutorStatus = {
  provider: string;
  model: string;
  hintLevel: number;
  solved: boolean;
  failedSubmissions: number;
  solutionUnlocked: boolean;
  solutionUnlockAfter: number;
  remainingToday: number;
  remainingForProblem: number;
  cooldownSec: number;
  budgetExhausted: boolean;
};

export type UsageUser = { name: string | null; email: string };

export type TutorUsageReport = {
  spentTodayUsd: number;
  dailyBudgetUsd: number;
  daily: { day: string; replies: number; costUsd: number; blocked: number; cached: number }[];
  topUsers: { userId: string; user: UsageUser | null; replies: number; costUsd: number }[];
  flagged: {
    id: string;
    userId: string;
    user: UsageUser | null;
    problem: { title: string; slug: string; kind: ProblemKind } | null;
    problemId: string;
    role: "USER" | "ASSISTANT";
    action: TutorAction;
    content: string;
    flagReason: string | null;
    createdAt: string;
  }[];
};

// ---- SQL lab ----

export type ProblemKind = "CODE" | "SQL";
export type { ResultSet } from "@sql-shared/compare";
export type { PublicSqlSpec, SqlJudgeResult } from "@sql-shared/types";
export type { TableInfo, ColumnInfo, RunOutcome, PlanOutcome } from "@sql-shared/runner";

export type SqlTrackItem = {
  id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  mode: "query" | "mutation";
  database: string | null;
  status: ProblemStatus;
  acceptanceRate: number | null;
};

export type SqlChapter = { title: string; track: "lesson" | "challenge"; description: string | null; problems: SqlTrackItem[] };

export type SqlProgress = { lesson: { solved: number; total: number }; challenge: { solved: number; total: number } };

export type SqlTrack = {
  chapters: SqlChapter[];
  progress: SqlProgress;
  databases: { name: string; title: string; description: string }[];
};

export type SqlProblem = {
  id: string;
  slug: string;
  title: string;
  kind: "SQL";
  difficulty: Difficulty;
  tags: string[];
  description: string;
  hints: string[];
  editorial: string | null;
  hasEditorial: boolean;
  position: number | null;
  sql: import("@sql-shared/types").PublicSqlSpec;
  referenceSolutions?: { SQL?: string };
  progress: ProblemDetail["progress"];
  stats: ProblemDetail["stats"];
  navigation: ProblemDetail["navigation"];
};

export type SqlDatabaseInfo = { name: string; title: string; description: string; setup: string };

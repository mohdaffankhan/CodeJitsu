import { config as loadEnv } from "dotenv";
import { z } from "zod";

loadEnv();

const num = (fallback: number) => z.coerce.number().finite().default(fallback);

const envSchema = z.object({
  PORT: num(8000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.string().optional(),
  DIRECT_URL: z.string().optional(),
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters"),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),

  // Codebox (Judge0-compatible) code execution engine
  CODEBOX_URL: z.string().url().default("http://localhost:3000"),
  CODEBOX_AUTH_TOKEN: z.string().default(""),
  CODEBOX_POLL_TIMEOUT_MS: num(30_000),

  // SQL lab judge: worker threads each running an in-process Postgres (PGlite)
  SQL_JUDGE_WORKERS: z.coerce.number().int().min(1).max(8).default(2),
  SQL_JUDGE_TIMEOUT_MS: num(3000),

  // Optional Redis; falls back to an in-process store when unset (dev/tests only)
  REDIS_URL: z.string().optional(),

  // AI tutor
  LLM_PROVIDER: z.enum(["openai", "mock"]).default("mock"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-5.4-nano"),
  OPENAI_REASONING_EFFORT: z
    .enum(["none", "minimal", "low", "medium", "high"])
    .optional()
    .or(z.literal("").transform(() => undefined)),
  LLM_INPUT_USD_PER_MTOK: num(0.2),
  LLM_CACHED_INPUT_USD_PER_MTOK: num(0.02),
  LLM_OUTPUT_USD_PER_MTOK: num(1.25),
  TUTOR_MAX_OUTPUT_TOKENS: num(900),

  // Abuse & cost controls
  TUTOR_PER_MINUTE: num(5),
  TUTOR_PER_DAY: num(25),
  TUTOR_PER_PROBLEM_PER_DAY: num(12),
  TUTOR_GLOBAL_DAILY_BUDGET_USD: num(0.05),
  TUTOR_FLAGS_BEFORE_COOLDOWN: num(3),
  TUTOR_COOLDOWN_MINUTES: num(60),
  TUTOR_SOLUTION_UNLOCK_FAILED_ATTEMPTS: num(5),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
  throw new Error(`Invalid environment configuration:\n${issues}`);
}
const env = parsed.data;

if (env.LLM_PROVIDER === "openai" && !env.OPENAI_API_KEY) {
  throw new Error("LLM_PROVIDER=openai requires OPENAI_API_KEY");
}

export const config = Object.freeze({
  port: env.PORT,
  env: env.NODE_ENV,
  isProd: env.NODE_ENV === "production",
  database_url: env.DATABASE_URL,
  direct_url: env.DIRECT_URL,
  jwt_secret: env.JWT_SECRET,
  cors_origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()),
  trust_proxy: env.TRUST_PROXY,
  codebox: {
    url: env.CODEBOX_URL.replace(/\/$/, ""),
    authToken: env.CODEBOX_AUTH_TOKEN,
    pollTimeoutMs: env.CODEBOX_POLL_TIMEOUT_MS,
  },
  sqlJudge: {
    workers: env.SQL_JUDGE_WORKERS,
    timeoutMs: env.SQL_JUDGE_TIMEOUT_MS,
  },
  redisUrl: env.REDIS_URL,
  llm: {
    provider: env.LLM_PROVIDER,
    openaiApiKey: env.OPENAI_API_KEY,
    model: env.OPENAI_MODEL,
    reasoningEffort: env.OPENAI_REASONING_EFFORT,
    pricing: {
      inputPerMTok: env.LLM_INPUT_USD_PER_MTOK,
      cachedInputPerMTok: env.LLM_CACHED_INPUT_USD_PER_MTOK,
      outputPerMTok: env.LLM_OUTPUT_USD_PER_MTOK,
    },
    maxOutputTokens: env.TUTOR_MAX_OUTPUT_TOKENS,
  },
  tutor: {
    perMinute: env.TUTOR_PER_MINUTE,
    perDay: env.TUTOR_PER_DAY,
    perProblemPerDay: env.TUTOR_PER_PROBLEM_PER_DAY,
    globalDailyBudgetUsd: env.TUTOR_GLOBAL_DAILY_BUDGET_USD,
    flagsBeforeCooldown: env.TUTOR_FLAGS_BEFORE_COOLDOWN,
    cooldownMinutes: env.TUTOR_COOLDOWN_MINUTES,
    solutionUnlockFailedAttempts: env.TUTOR_SOLUTION_UNLOCK_FAILED_ATTEMPTS,
  },
});

export type AppConfig = typeof config;

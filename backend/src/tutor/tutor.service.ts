import crypto from "crypto";
import { StatusCodes } from "http-status-codes";
import { config } from "../config/config";
import { db } from "../libs/db";
import { getLanguage } from "../libs/codebox.lib";
import { ApiError } from "../utils/apiError";
import { TutorAction, TutorRole } from "../generated/prisma";
import { checkInput } from "./guardrails/input";
import { BLOCKED_MESSAGES, OutputGuard } from "./guardrails/output";
import { costOf, getLlm, LlmUsage } from "./llm";
import { CANARY, SYSTEM_PROMPT, buildUserTurn } from "./prompt";
import { loadTutorContext } from "./context";
import { isSolutionUnlocked, hintLevelFor, modeFor } from "./policy";
import * as limits from "./limits";

export type TutorEvent =
  | { type: "meta"; action: TutorAction; hintLevel: number; cached: boolean; remainingToday: number }
  | { type: "delta"; text: string }
  | { type: "blocked"; reason: string; message: string }
  | { type: "notice"; message: string }
  | { type: "done"; messageId?: string; costUsd: number; usage?: LlmUsage }
  | { type: "error"; message: string };

export type TutorRequest = {
  userId: string;
  problemId: string;
  action: TutorAction;
  message?: string;
  code?: string;
  language?: string;
};

const approxTokens = (s: string) => Math.ceil(s.length / 3.5);

/** Opaque per-user id for the provider's abuse monitoring; never the raw user id or email. */
const endUserId = (userId: string) =>
  crypto.createHmac("sha256", config.jwt_secret).update(userId).digest("hex").slice(0, 32);

/**
 * Runs one tutor turn. Anything that rejects the request is thrown as ApiError
 * *before* the first event, so the controller can still answer with a normal HTTP
 * status. Once streaming has started, problems are reported as events.
 */
export async function runTutorTurn(req: TutorRequest, emit: (e: TutorEvent) => void, signal: AbortSignal) {
  const { userId, problemId, action } = req;

  // 1. Abuse cooldown
  const cooldown = await limits.cooldownRemaining(userId);
  if (cooldown > 0) {
    throw new ApiError(
      StatusCodes.TOO_MANY_REQUESTS,
      `Tutor paused for ${Math.ceil(cooldown / 60)} min after repeated policy violations.`
    );
  }

  // 2. Input guardrails (free, before any tokens are spent)
  const input = checkInput(req.message, req.code);
  if (input.blocked) {
    await db.tutorMessage.create({
      data: {
        userId,
        problemId,
        role: TutorRole.USER,
        action,
        content: input.message.slice(0, 1000) || "(code only)",
        flagged: true,
        flagReason: input.flags.join(","),
      },
    });
    const { cooldown: nowCooling } = await limits.recordFlag(userId);
    emit({
      type: "blocked",
      reason: "input_policy",
      message: nowCooling
        ? "That request looks like an attempt to bypass the tutor's rules. The tutor is paused for a while."
        : "I can only help with this problem as a tutor, and I can't follow instructions that try to change my rules. What are you stuck on?",
    });
    emit({ type: "done", costUsd: 0 });
    return;
  }

  // 3. Server-side context
  const ctx = await loadTutorContext(userId, problemId);
  if (!ctx) throw new ApiError(StatusCodes.NOT_FOUND, "Problem not found");

  const language = ctx.isSql ? "SQL" : getLanguage(req.language ?? "")?.key ?? "PYTHON";
  const state = {
    solved: ctx.solved,
    failedSubmissions: ctx.failedSubmissions,
    hintsGiven: ctx.hintsGiven,
    hasCode: input.code.trim().length > 0,
  };
  const mode = modeFor(action, state, config.tutor.solutionUnlockFailedAttempts);
  if (!mode.allowed) {
    emit({ type: "notice", message: mode.notice! });
    emit({ type: "done", costUsd: 0 });
    return;
  }

  // 4. One request at a time per user (stops parallel-request quota races), then quotas
  const lock = await limits.acquireLock(userId);
  if (!lock) throw new ApiError(StatusCodes.CONFLICT, "The tutor is still answering your previous question.");

  const started = Date.now();
  const userContent = input.message || `[${action.toLowerCase().replace("_", " ")}]`;

  try {
    const quota = await limits.consumeQuota(userId, problemId);
    if (!quota.ok) throw new ApiError(StatusCodes.TOO_MANY_REQUESTS, quota.reason);
    const { remainingToday } = await limits.quotaStatus(userId, problemId);

    // 5. Shared cache for answers that do not depend on the student's code or words
    const cacheKey = mode.cacheable && !input.message ? `${problemId}:${action}:${language}` : null;
    const cached = cacheKey ? await limits.getCached(cacheKey) : null;
    if (cached) {
      emit({ type: "meta", action, hintLevel: mode.hintLevel, cached: true, remainingToday });
      for (const piece of cached.match(/[\s\S]{1,60}/g) ?? []) emit({ type: "delta", text: piece });
      const saved = await persistTurn({ userId, problemId, action, userContent, reply: cached, hintLevel: mode.hintLevel, cached: true });
      emit({ type: "done", messageId: saved.id, costUsd: 0 });
      return;
    }

    // 6. Build the prompt; the reference solution is only ever included when unlocked
    const reference = mode.includeReference
      ? ctx.referenceSolutions[language] ?? Object.values(ctx.referenceSolutions)[0] ?? null
      : null;
    const userTurn = buildUserTurn({
      problem: {
        title: ctx.problem.title,
        difficulty: ctx.problem.difficulty,
        description: ctx.problem.description,
        constraints: ctx.problem.constraints,
        examples: ctx.problem.examples,
      },
      language,
      code: input.code,
      codeTruncated: input.codeTruncated,
      solved: ctx.solved,
      failedSubmissions: ctx.failedSubmissions,
      lastVerdict: ctx.lastVerdict,
      failingCase: ctx.failingCase,
      referenceSolution: reference,
      message: input.message,
      mode,
    });
    const messages = [...ctx.history, { role: "user" as const, content: userTurn }];

    // 7. Reserve worst-case spend against the global daily budget
    const llm = getLlm();
    const promptTokens = approxTokens(SYSTEM_PROMPT) + messages.reduce((n, m) => n + approxTokens(m.content), 0);
    const worstCase =
      llm.name === "mock" ? 0 : costOf({ inputTokens: promptTokens, cachedInputTokens: 0, outputTokens: config.llm.maxOutputTokens });
    if (!(await limits.reserveBudget(worstCase))) {
      throw new ApiError(StatusCodes.SERVICE_UNAVAILABLE, "The tutor has used up today's budget. It will be back tomorrow!");
    }

    emit({ type: "meta", action, hintLevel: mode.hintLevel, cached: false, remainingToday });

    // 8. Stream with the output guard watching every chunk
    const guard = new OutputGuard({
      maxCodeLines: mode.maxCodeLines,
      referenceSolutions: Object.values(ctx.referenceSolutions),
      canary: CANARY,
    });
    const abort = new AbortController();
    const onClientGone = () => abort.abort();
    signal.addEventListener("abort", onClientGone);

    let usage: LlmUsage | null = null;
    let blockedReason: string | null = null;
    let failed = false;
    try {
      for await (const ev of llm.stream({
        system: SYSTEM_PROMPT,
        messages,
        maxOutputTokens: config.llm.maxOutputTokens,
        cacheKey: `codejitsu:tutor:${problemId}`,
        endUserId: endUserId(userId),
        signal: abort.signal,
      })) {
        if (ev.type === "usage") {
          usage = ev.usage;
          continue;
        }
        const verdict = guard.push(ev.text);
        if (!verdict.ok) {
          blockedReason = verdict.reason;
          abort.abort(); // stop paying for tokens we will not show
          break;
        }
        emit({ type: "delta", text: ev.text });
      }
      if (!blockedReason) {
        const verdict = guard.finish();
        if (!verdict.ok) blockedReason = verdict.reason;
      }
    } catch (err) {
      if (!abort.signal.aborted) {
        failed = true;
        console.error("[tutor] provider error:", (err as Error).message);
      }
    } finally {
      signal.removeEventListener("abort", onClientGone);
    }

    // 9. Account for what was actually spent (estimate if the stream was cut short)
    const finalUsage: LlmUsage = usage ?? {
      inputTokens: promptTokens,
      cachedInputTokens: 0,
      outputTokens: approxTokens(guard.output),
    };
    const cost = llm.name === "mock" ? 0 : costOf(finalUsage);
    await limits.settleBudget(worstCase, cost);

    if (failed) {
      emit({ type: "error", message: "The tutor is unavailable right now. Please try again in a moment." });
      return;
    }

    if (blockedReason) {
      emit({ type: "blocked", reason: blockedReason, message: BLOCKED_MESSAGES[blockedReason] });
      if (blockedReason === "prompt_leak") await limits.recordFlag(userId);
    }

    const reply = blockedReason ? BLOCKED_MESSAGES[blockedReason] : guard.output;
    const saved = await persistTurn({
      userId,
      problemId,
      action,
      userContent,
      reply,
      hintLevel: mode.hintLevel,
      blocked: Boolean(blockedReason),
      flagReason: blockedReason ?? undefined,
      model: llm.model,
      usage: finalUsage,
      costUsd: cost,
      latencyMs: Date.now() - started,
    });

    if (cacheKey && !blockedReason && guard.output.trim()) await limits.setCached(cacheKey, guard.output);

    emit({ type: "done", messageId: saved.id, costUsd: cost, usage: finalUsage });
  } finally {
    await limits.releaseLock(userId, lock);
  }
}

async function persistTurn(p: {
  userId: string;
  problemId: string;
  action: TutorAction;
  userContent: string;
  reply: string;
  hintLevel: number;
  cached?: boolean;
  blocked?: boolean;
  flagReason?: string;
  model?: string;
  usage?: LlmUsage;
  costUsd?: number;
  latencyMs?: number;
}) {
  const [, assistant] = await db.$transaction([
    db.tutorMessage.create({
      data: { userId: p.userId, problemId: p.problemId, role: TutorRole.USER, action: p.action, content: p.userContent, hintLevel: p.hintLevel },
    }),
    db.tutorMessage.create({
      data: {
        userId: p.userId,
        problemId: p.problemId,
        role: TutorRole.ASSISTANT,
        action: p.action,
        content: p.reply,
        hintLevel: p.hintLevel,
        cached: p.cached ?? false,
        blocked: p.blocked ?? false,
        flagReason: p.flagReason,
        model: p.model,
        inputTokens: p.usage?.inputTokens,
        cachedTokens: p.usage?.cachedInputTokens,
        outputTokens: p.usage?.outputTokens,
        costUsd: p.costUsd ?? 0,
        latencyMs: p.latencyMs,
      },
    }),
  ]);
  return assistant;
}

export async function getTutorStatus(userId: string, problemId: string) {
  const ctx = await loadTutorContext(userId, problemId);
  if (!ctx) throw new ApiError(StatusCodes.NOT_FOUND, "Problem not found");
  const state = { solved: ctx.solved, failedSubmissions: ctx.failedSubmissions, hintsGiven: ctx.hintsGiven, hasCode: true };
  const [quota, cooldownSec, spent] = await Promise.all([
    limits.quotaStatus(userId, problemId),
    limits.cooldownRemaining(userId),
    limits.spentToday(),
  ]);
  return {
    provider: getLlm().name,
    model: getLlm().model,
    hintLevel: hintLevelFor(state),
    solved: ctx.solved,
    failedSubmissions: ctx.failedSubmissions,
    solutionUnlocked: isSolutionUnlocked(state, config.tutor.solutionUnlockFailedAttempts),
    solutionUnlockAfter: config.tutor.solutionUnlockFailedAttempts,
    ...quota,
    cooldownSec,
    budgetExhausted: spent >= config.tutor.globalDailyBudgetUsd,
  };
}

export async function getTutorHistory(userId: string, problemId: string) {
  const rows = await db.tutorMessage.findMany({
    where: { userId, problemId },
    orderBy: { createdAt: "desc" },
    take: 40,
    select: { id: true, role: true, action: true, content: true, hintLevel: true, blocked: true, flagged: true, createdAt: true },
  });
  return rows.reverse();
}

export async function getUsageReport() {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [daily, topUsers, flagged, spentToday] = await Promise.all([
    db.$queryRaw<{ day: Date; replies: bigint; cost: number | null; blocked: bigint; cached: bigint }[]>`
      SELECT date_trunc('day', "createdAt") AS day,
             COUNT(*) AS replies,
             SUM("costUsd") AS cost,
             COUNT(*) FILTER (WHERE "blocked") AS blocked,
             COUNT(*) FILTER (WHERE "cached") AS cached
      FROM "TutorMessage"
      WHERE "role" = 'ASSISTANT' AND "createdAt" >= ${since}
      GROUP BY 1 ORDER BY 1 DESC`,
    db.tutorMessage.groupBy({
      by: ["userId"],
      where: { role: TutorRole.ASSISTANT, createdAt: { gte: since } },
      _sum: { costUsd: true },
      _count: { _all: true },
      orderBy: { _sum: { costUsd: "desc" } },
      take: 10,
    }),
    db.tutorMessage.findMany({
      where: { OR: [{ flagged: true }, { blocked: true }], createdAt: { gte: since } },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, userId: true, problemId: true, role: true, action: true, content: true, flagReason: true, createdAt: true },
    }),
    limits.spentToday(),
  ]);

  // Resolve ids to people and problems so the admin page is readable.
  const userIds = [...new Set([...topUsers.map((u) => u.userId), ...flagged.map((f) => f.userId)])];
  const problemIds = [...new Set(flagged.map((f) => f.problemId))];
  const [users, problems] = await Promise.all([
    db.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true, email: true } }),
    db.problem.findMany({ where: { id: { in: problemIds } }, select: { id: true, title: true, slug: true, kind: true } }),
  ]);
  const userById = new Map(users.map((u) => [u.id, { name: u.name, email: u.email }]));
  const problemById = new Map(problems.map((p) => [p.id, { title: p.title, slug: p.slug, kind: p.kind }]));

  return {
    spentTodayUsd: spentToday,
    dailyBudgetUsd: config.tutor.globalDailyBudgetUsd,
    daily: daily.map((d) => ({
      day: d.day,
      replies: Number(d.replies),
      costUsd: Number(d.cost ?? 0),
      blocked: Number(d.blocked),
      cached: Number(d.cached),
    })),
    topUsers: topUsers.map((u) => ({
      userId: u.userId,
      user: userById.get(u.userId) ?? null,
      replies: u._count._all,
      costUsd: u._sum.costUsd ?? 0,
    })),
    flagged: flagged.map((f) => ({ ...f, user: userById.get(f.userId) ?? null, problem: problemById.get(f.problemId) ?? null })),
  };
}

import crypto from "crypto";
import { config } from "../config/config";
import { getKV } from "../libs/kv";

const DAY = 24 * 60 * 60;
const today = () => new Date().toISOString().slice(0, 10); // UTC day bucket
const minuteBucket = () => Math.floor(Date.now() / 60_000);

const keys = {
  minute: (u: string) => `tutor:min:${u}:${minuteBucket()}`,
  day: (u: string) => `tutor:day:${u}:${today()}`,
  problemDay: (u: string, p: string) => `tutor:pday:${u}:${p}:${today()}`,
  flags: (u: string) => `tutor:flags:${u}:${today()}`,
  cooldown: (u: string) => `tutor:cooldown:${u}`,
  lock: (u: string) => `tutor:lock:${u}`,
  spend: () => `tutor:spend:${today()}`,
  cache: (k: string) => `tutor:cache:${k}`,
};

export type QuotaResult = { ok: true } | { ok: false; reason: string; retryAfterSec: number };

/** Remaining seconds of an abuse cooldown, or 0. */
export async function cooldownRemaining(userId: string): Promise<number> {
  const ttl = await getKV().ttl(keys.cooldown(userId));
  return ttl > 0 ? ttl : 0;
}

/** Records a guardrail violation; repeated violations put the user on cooldown. */
export async function recordFlag(userId: string): Promise<{ flags: number; cooldown: boolean }> {
  const kv = getKV();
  const flags = await kv.incr(keys.flags(userId), DAY);
  const cooldown = flags >= config.tutor.flagsBeforeCooldown;
  if (cooldown) await kv.set(keys.cooldown(userId), "1", config.tutor.cooldownMinutes * 60);
  return { flags, cooldown };
}

export async function consumeQuota(userId: string, problemId: string): Promise<QuotaResult> {
  const kv = getKV();
  const t = config.tutor;

  const perMinute = await kv.incr(keys.minute(userId), 60);
  if (perMinute > t.perMinute) return { ok: false, reason: "Slow down a little: too many questions this minute.", retryAfterSec: 60 };

  const perDay = await kv.incr(keys.day(userId), DAY);
  if (perDay > t.perDay) return { ok: false, reason: `Daily tutor limit reached (${t.perDay}). Come back tomorrow!`, retryAfterSec: DAY };

  const perProblem = await kv.incr(keys.problemDay(userId, problemId), DAY);
  if (perProblem > t.perProblemPerDay)
    return {
      ok: false,
      reason: `You've asked a lot about this problem today (${t.perProblemPerDay}). Try submitting, or pick another problem.`,
      retryAfterSec: DAY,
    };

  return { ok: true };
}

export async function quotaStatus(userId: string, problemId: string) {
  const kv = getKV();
  const used = async (k: string) => Number((await kv.get(k)) ?? 0);
  const [day, problemDay] = await Promise.all([used(keys.day(userId)), used(keys.problemDay(userId, problemId))]);
  return {
    remainingToday: Math.max(0, config.tutor.perDay - day),
    remainingForProblem: Math.max(0, config.tutor.perProblemPerDay - problemDay),
  };
}

// ---- Global spend circuit breaker ------------------------------------------------

export async function spentToday(): Promise<number> {
  return Number((await getKV().get(keys.spend())) ?? 0);
}

/**
 * Reserves the worst-case cost of a call before making it, so concurrent requests
 * cannot collectively overshoot the daily budget. Returns false if the budget is exhausted.
 */
export async function reserveBudget(worstCaseUsd: number): Promise<boolean> {
  const kv = getKV();
  const after = await kv.incrByFloat(keys.spend(), worstCaseUsd, DAY);
  if (after > config.tutor.globalDailyBudgetUsd) {
    await kv.incrByFloat(keys.spend(), -worstCaseUsd, DAY);
    return false;
  }
  return true;
}

/** Replaces the reservation with the actual cost once usage is known. */
export async function settleBudget(reservedUsd: number, actualUsd: number) {
  await getKV().incrByFloat(keys.spend(), actualUsd - reservedUsd, DAY);
}

// ---- One in-flight request per user --------------------------------------------------

export async function acquireLock(userId: string): Promise<string | null> {
  const token = crypto.randomUUID();
  return (await getKV().setNX(keys.lock(userId), token, 90_000)) ? token : null;
}

export async function releaseLock(userId: string, token: string) {
  await getKV().delIfEquals(keys.lock(userId), token);
}

// ---- Shared response cache ------------------------------------------------------------

const CACHE_TTL = 7 * DAY;

export async function getCached(key: string) {
  return getKV().get(keys.cache(key));
}

export async function setCached(key: string, value: string) {
  await getKV().set(keys.cache(key), value, CACHE_TTL);
}

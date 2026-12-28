import Redis from "ioredis";
import { config } from "../config/config";

/**
 * Minimal key-value surface used for rate limits, locks, spend counters and the
 * shared response cache. Redis in production; an in-process Map for dev/tests.
 * The in-memory store is per-process, so it is NOT safe behind multiple replicas.
 */
export interface KV {
  incr(key: string, ttlSec: number): Promise<number>;
  incrByFloat(key: string, amount: number, ttlSec: number): Promise<number>;
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSec: number): Promise<void>;
  /** Atomic set-if-absent; returns true when the caller acquired the key. */
  setNX(key: string, value: string, ttlMs: number): Promise<boolean>;
  /** Deletes only if the current value matches (safe lock release). */
  delIfEquals(key: string, value: string): Promise<void>;
  ttl(key: string): Promise<number>;
}

class RedisKV implements KV {
  constructor(private redis: Redis) {}

  async incr(key: string, ttlSec: number) {
    const [[, count]] = (await this.redis.multi().incr(key).expire(key, ttlSec, "NX").exec()) as [
      [Error | null, number],
    ];
    return count;
  }
  async incrByFloat(key: string, amount: number, ttlSec: number) {
    const [[, value]] = (await this.redis.multi().incrbyfloat(key, amount).expire(key, ttlSec, "NX").exec()) as [
      [Error | null, string],
    ];
    return Number(value);
  }
  get(key: string) {
    return this.redis.get(key);
  }
  async set(key: string, value: string, ttlSec: number) {
    await this.redis.set(key, value, "EX", ttlSec);
  }
  async setNX(key: string, value: string, ttlMs: number) {
    return (await this.redis.set(key, value, "PX", ttlMs, "NX")) === "OK";
  }
  async delIfEquals(key: string, value: string) {
    await this.redis.eval(
      "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end",
      1,
      key,
      value
    );
  }
  ttl(key: string) {
    return this.redis.ttl(key);
  }
}

export class MemoryKV implements KV {
  private store = new Map<string, { value: string; expiresAt: number }>();

  private live(key: string) {
    const entry = this.store.get(key);
    if (entry && entry.expiresAt <= Date.now()) {
      this.store.delete(key);
      return undefined;
    }
    return entry;
  }
  async incr(key: string, ttlSec: number) {
    return this.incrByFloat(key, 1, ttlSec);
  }
  async incrByFloat(key: string, amount: number, ttlSec: number) {
    const entry = this.live(key);
    const value = (entry ? Number(entry.value) : 0) + amount;
    this.store.set(key, { value: String(value), expiresAt: entry?.expiresAt ?? Date.now() + ttlSec * 1000 });
    return value;
  }
  async get(key: string) {
    return this.live(key)?.value ?? null;
  }
  async set(key: string, value: string, ttlSec: number) {
    this.store.set(key, { value, expiresAt: Date.now() + ttlSec * 1000 });
  }
  async setNX(key: string, value: string, ttlMs: number) {
    if (this.live(key)) return false;
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
    return true;
  }
  async delIfEquals(key: string, value: string) {
    if (this.live(key)?.value === value) this.store.delete(key);
  }
  async ttl(key: string) {
    const entry = this.live(key);
    return entry ? Math.ceil((entry.expiresAt - Date.now()) / 1000) : -2;
  }
}

let instance: KV | null = null;

export function getKV(): KV {
  if (instance) return instance;
  if (config.redisUrl) {
    const redis = new Redis(config.redisUrl, { maxRetriesPerRequest: 2, enableOfflineQueue: true });
    redis.on("error", (err) => console.error("[redis]", err.message));
    instance = new RedisKV(redis);
  } else {
    if (config.isProd) {
      console.warn("[kv] REDIS_URL not set: using in-memory store. Limits will not be shared across replicas.");
    }
    instance = new MemoryKV();
  }
  return instance;
}

/** Test hook. */
export function setKV(kv: KV) {
  instance = kv;
}

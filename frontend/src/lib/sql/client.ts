/**
 * Main-thread handle to the SQL worker. Every request has a deadline; when it
 * passes, the worker is terminated and a fresh one boots in its place (WASM
 * Postgres cannot be interrupted any other way). Subscribers hear about boots
 * and resets so the UI can show "Starting Postgres…" and reload playground data.
 */
import type { RunOutcome, RunRequest, TableInfo, PlanOutcome } from "@sql-shared/runner";
import type { PlaygroundOutcome, WorkerRequest } from "./sql.worker";

export type EngineStatus = "idle" | "booting" | "ready" | "error";

export class SqlTimeoutError extends Error {
  constructor(seconds: number) {
    super(`Time limit exceeded: the query ran longer than ${seconds} s and was stopped. Look for an accidental cross join or a runaway recursive CTE.`);
  }
}

type Pending = { resolve: (v: unknown) => void; reject: (e: Error) => void; timer: number };
type Listener = (status: EngineStatus, event?: "reset") => void;

const TIMEOUTS: Record<WorkerRequest["type"], number> = {
  run: 5_000,
  introspect: 5_000,
  explain: 8_000,
  "pg-load": 10_000,
  "pg-exec": 8_000,
  "pg-introspect": 5_000,
  "pg-explain": 8_000,
  "pg-import": 20_000,
};

class SqlEngine {
  private worker: Worker | null = null;
  private pending = new Map<number, Pending>();
  private nextId = 1;
  private bootPromise: Promise<void> | null = null;
  private listeners = new Set<Listener>();
  status: EngineStatus = "idle";
  bootMs: number | null = null;

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private setStatus(status: EngineStatus, event?: "reset") {
    this.status = status;
    for (const fn of this.listeners) fn(status, event);
  }

  /** Starts Postgres in the background (call early, e.g. when the SQL lab opens). */
  boot(): Promise<void> {
    if (this.bootPromise) return this.bootPromise;
    const started = performance.now();
    this.setStatus("booting");
    const worker = new Worker(new URL("./sql.worker.ts", import.meta.url), { type: "module", name: "codejitsu-sql" });
    this.worker = worker;
    worker.onmessage = (e: MessageEvent) => this.onMessage(e.data);
    worker.onerror = (e) => {
      console.error("[sql] worker error", e.message);
    };
    this.bootPromise = new Promise<void>((resolve, reject) => {
      const onBoot = (e: MessageEvent) => {
        if (e.data?.type === "ready") {
          worker.removeEventListener("message", onBoot);
          this.bootMs = Math.round(performance.now() - started);
          this.setStatus("ready");
          resolve();
        } else if (e.data?.type === "boot-error") {
          worker.removeEventListener("message", onBoot);
          this.setStatus("error");
          this.bootPromise = null;
          reject(new Error(e.data.error));
        }
      };
      worker.addEventListener("message", onBoot);
    });
    worker.postMessage({ type: "boot" });
    return this.bootPromise;
  }

  private onMessage(data: { id?: number; ok?: boolean; result?: unknown; error?: string }) {
    if (data.id === undefined) return;
    const p = this.pending.get(data.id);
    if (!p) return;
    this.pending.delete(data.id);
    clearTimeout(p.timer);
    if (data.ok) p.resolve(data.result);
    else p.reject(new Error(data.error ?? "SQL engine error"));
  }

  /** Kills the worker (losing playground state) and boots a new one. */
  private restart() {
    this.worker?.terminate();
    this.worker = null;
    this.bootPromise = null;
    for (const p of this.pending.values()) {
      clearTimeout(p.timer);
      p.reject(new Error("The SQL engine was restarted."));
    }
    this.pending.clear();
    void this.boot().then(() => this.setStatus("ready", "reset"));
  }

  private async request<T>(msg: WorkerRequest): Promise<T> {
    await this.boot();
    const id = this.nextId++;
    const timeoutMs = TIMEOUTS[msg.type];
    return new Promise<T>((resolve, reject) => {
      const timer = window.setTimeout(() => {
        this.pending.delete(id);
        reject(new SqlTimeoutError(timeoutMs / 1000));
        this.restart();
      }, timeoutMs);
      this.pending.set(id, { resolve: resolve as (v: unknown) => void, reject, timer });
      this.worker!.postMessage({ id, msg });
    });
  }

  run(req: RunRequest) {
    return this.request<RunOutcome>({ type: "run", req });
  }
  introspect(setup: string) {
    return this.request<TableInfo[]>({ type: "introspect", setup });
  }
  explain(setup: string, sql: string) {
    return this.request<PlanOutcome>({ type: "explain", setup, sql });
  }
  playgroundLoad(setup: string) {
    return this.request<true>({ type: "pg-load", setup });
  }
  playgroundExec(sql: string) {
    return this.request<PlaygroundOutcome>({ type: "pg-exec", sql });
  }
  playgroundIntrospect() {
    return this.request<TableInfo[]>({ type: "pg-introspect" });
  }
  playgroundExplain(sql: string) {
    return this.request<PlanOutcome>({ type: "pg-explain", sql });
  }
  playgroundImport(table: string, columns: { name: string; type: string }[], rows: (string | null)[][]) {
    return this.request<{ rows: number }>({ type: "pg-import", table, columns, rows });
  }
}

/** One engine per tab, shared by the SQL workspace and the playground. */
export const sqlEngine = new SqlEngine();

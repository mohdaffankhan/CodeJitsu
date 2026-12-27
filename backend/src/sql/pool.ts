/**
 * A small pool of SQL judge worker threads. Jobs queue until a warm worker is
 * free; a job that runs past its time limit gets its worker terminated and
 * replaced, and resolves as a time-limit failure. Workers that report a dirty
 * database or crash are replaced too.
 */
import path from "node:path";
import { Worker } from "node:worker_threads";
import type { RunOutcome, RunRequest } from "./shared/runner";

export type PoolOutcome = RunOutcome | { ok: false; phase: "timeout"; error: string; ms: number };

type Slot = {
  worker: Worker;
  ready: boolean;
  job: Pending | null;
  timer: NodeJS.Timeout | null;
  jobsDone: number;
};

type Pending = {
  id: number;
  req: RunRequest;
  resolve: (o: PoolOutcome) => void;
  reject: (e: Error) => void;
  startedAt?: number;
};

export class PoolBusyError extends Error {}

const RECYCLE_AFTER_JOBS = 2_000;

export class SqlJudgePool {
  private slots: Slot[] = [];
  private queue: Pending[] = [];
  private nextId = 1;
  private closed = false;

  constructor(
    private readonly size: number,
    private readonly timeoutMs: number,
    private readonly maxQueue = 200
  ) {}

  /** Starts the workers (each takes ~1–2 s to boot Postgres). Idempotent. */
  warm(): void {
    if (this.closed) return;
    while (this.slots.length < this.size) this.slots.push(this.spawn());
  }

  run(req: RunRequest): Promise<PoolOutcome> {
    this.warm();
    if (this.queue.length >= this.maxQueue) {
      return Promise.reject(new PoolBusyError("The SQL judge is busy, try again in a moment."));
    }
    return new Promise((resolve, reject) => {
      this.queue.push({ id: this.nextId++, req, resolve, reject });
      this.dispatch();
    });
  }

  stats() {
    return {
      workers: this.slots.length,
      ready: this.slots.filter((s) => s.ready).length,
      busy: this.slots.filter((s) => s.job).length,
      queued: this.queue.length,
    };
  }

  async close(): Promise<void> {
    this.closed = true;
    for (const p of this.queue) p.reject(new Error("SQL judge shut down"));
    this.queue = [];
    await Promise.all(
      this.slots.map((s) => {
        if (s.timer) clearTimeout(s.timer);
        return s.worker.terminate();
      })
    );
    this.slots = [];
  }

  private spawn(): Slot {
    const isTs = __filename.endsWith(".ts");
    const file = path.join(__dirname, isTs ? "worker.ts" : "worker.js");
    const worker = new Worker(file, {
      execArgv: isTs ? ["-r", "ts-node/register/transpile-only"] : [],
      resourceLimits: { maxOldGenerationSizeMb: 256 },
      stdout: false,
      stderr: false,
    });
    const slot: Slot = { worker, ready: false, job: null, timer: null, jobsDone: 0 };

    worker.on("message", (msg: { type: string; id?: number; outcome?: RunOutcome; crash?: string; dirty?: boolean; message?: string }) => {
      if (msg.type === "ready") {
        slot.ready = true;
        this.dispatch();
        return;
      }
      if (msg.type === "fatal") {
        console.error("[sql-judge] worker failed to start:", msg.message);
        return;
      }
      if (msg.type === "result" && slot.job && msg.id === slot.job.id) {
        const job = slot.job;
        if (slot.timer) clearTimeout(slot.timer);
        slot.timer = null;
        slot.job = null;
        slot.jobsDone++;
        if (msg.crash) job.reject(new Error(`SQL judge error: ${msg.crash}`));
        else job.resolve(msg.outcome!);
        if (msg.dirty || slot.jobsDone >= RECYCLE_AFTER_JOBS) this.replace(slot);
        else this.dispatch();
      }
    });
    worker.on("error", (err) => {
      console.error("[sql-judge] worker error:", err.message);
      slot.job?.reject(new Error("SQL judge worker crashed"));
      slot.job = null;
      this.replace(slot);
    });
    worker.on("exit", () => {
      if (this.slots.includes(slot) && !this.closed) {
        slot.job?.reject(new Error("SQL judge worker exited"));
        slot.job = null;
        this.replace(slot);
      }
    });
    return slot;
  }

  private replace(slot: Slot) {
    const i = this.slots.indexOf(slot);
    if (i < 0) return;
    if (slot.timer) clearTimeout(slot.timer);
    this.slots.splice(i, 1);
    slot.worker.removeAllListeners();
    void slot.worker.terminate();
    if (!this.closed) {
      this.slots.push(this.spawn());
      this.dispatch();
    }
  }

  private dispatch() {
    for (const slot of this.slots) {
      if (!this.queue.length) return;
      if (!slot.ready || slot.job) continue;
      const job = this.queue.shift()!;
      slot.job = job;
      job.startedAt = Date.now();
      slot.timer = setTimeout(() => {
        if (slot.job !== job) return;
        slot.job = null;
        job.resolve({
          ok: false,
          phase: "timeout",
          error: `Time limit exceeded: the query ran longer than ${(this.timeoutMs / 1000).toFixed(1)} s. Look for an accidental cross join or a runaway recursive CTE.`,
          ms: this.timeoutMs,
        });
        this.replace(slot);
      }, this.timeoutMs);
      slot.worker.postMessage({ id: job.id, req: job.req });
    }
  }
}

/**
 * SQL judge worker thread. Holds one warm, in-memory PGlite (Postgres compiled
 * to WASM: no network, no host filesystem) and runs one job at a time. The
 * parent kills and replaces the whole thread when a job exceeds its time limit,
 * which is the only reliable timeout: statement_timeout does not fire in WASM.
 */
import { parentPort } from "node:worker_threads";
import { PGlite } from "@electric-sql/pglite";
import { PGLITE_PARSERS } from "./shared/compare";
import { runSandboxed, RunRequest } from "./shared/runner";

export type WorkerJob = { id: number; req: RunRequest };

if (!parentPort) throw new Error("sql/worker.ts must run in a worker thread");
const port = parentPort;

const LEAK_CHECK = `SELECT count(*)::int AS n FROM pg_class c
  JOIN pg_namespace ns ON ns.oid = c.relnamespace WHERE ns.nspname = 'public'`;

(async () => {
  const db = new PGlite({ parsers: PGLITE_PARSERS });
  await db.waitReady;
  // A first trivial transaction warms the planner caches.
  await db.exec("BEGIN; SELECT 1; ROLLBACK;");
  port.postMessage({ type: "ready" });

  port.on("message", async (job: WorkerJob) => {
    try {
      const outcome = await runSandboxed(db, job.req);
      // Defence in depth: the run must leave the database empty. If anything
      // escaped the ROLLBACK, ask the parent to recycle this thread.
      const leak = await db.query<{ n: number }>(LEAK_CHECK);
      port.postMessage({ type: "result", id: job.id, outcome, dirty: Number(leak.rows[0]?.n ?? 0) > 0 });
    } catch (err) {
      port.postMessage({ type: "result", id: job.id, crash: (err as Error).message ?? String(err), dirty: true });
    }
  });
})().catch((err) => {
  port.postMessage({ type: "fatal", message: (err as Error).message ?? String(err) });
  process.exit(1);
});

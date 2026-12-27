/// <reference lib="webworker" />
/**
 * The SQL lab's in-browser Postgres (PGlite) lives in this worker, so a slow
 * query can never freeze the page: the main thread kills and replaces the whole
 * worker when a request runs past its deadline.
 *
 * Problem runs use the shared sandbox runner (BEGIN … ROLLBACK, identical to
 * the server judge). The playground keeps a persistent database instead.
 */
import { PGlite } from "@electric-sql/pglite";
import { explainSandboxed, introspect, introspectDataset, runSandboxed, type PgLike, type RunRequest } from "@sql-shared/runner";
import { checkPolicy } from "@sql-shared/policy";
import { objectsToResultSet, PGLITE_PARSERS, toResultSet, type ResultSet } from "@sql-shared/compare";

export type WorkerRequest =
  | { type: "run"; req: RunRequest }
  | { type: "introspect"; setup: string }
  | { type: "explain"; setup: string; sql: string }
  | { type: "pg-load"; setup: string }
  | { type: "pg-exec"; sql: string }
  | { type: "pg-introspect" }
  | { type: "pg-explain"; sql: string }
  | { type: "pg-import"; table: string; columns: { name: string; type: string }[]; rows: (string | null)[][] };

export type PlaygroundStatement = { command: string; affected: number; result: ResultSet | null };
export type PlaygroundOutcome =
  | { ok: true; statements: PlaygroundStatement[]; ms: number }
  | { ok: false; error: string; position?: number; ms: number; statements: PlaygroundStatement[] };

const MAX_ROWS = 1000;

/**
 * Two databases: "sandbox" stays empty between problem runs (each run loads its
 * dataset inside a rolled-back transaction); "playground" keeps the learner's
 * tables. Keeping them apart means playground tables never clash with a dataset.
 */
const dbs: Partial<Record<"sandbox" | "playground", Promise<PGlite>>> = {};
function getDb(kind: "sandbox" | "playground" = "sandbox"): Promise<PGlite> {
  if (!dbs[kind]) {
    dbs[kind] = (async () => {
      const db = new PGlite({ parsers: PGLITE_PARSERS });
      await db.waitReady;
      return db;
    })();
  }
  return dbs[kind]!;
}

const asPg = (db: PGlite) => db as unknown as PgLike;

function errorInfo(err: unknown) {
  const e = err as { message?: string; position?: string | number; hint?: string };
  const pos = e?.position !== undefined ? Number(e.position) : NaN;
  return {
    error: `${e?.message ?? String(err)}${e?.hint ? `\nHint: ${e.hint}` : ""}`,
    position: Number.isFinite(pos) && pos > 0 ? pos - 1 : undefined,
  };
}

/** Wipes the playground database back to an empty public schema. */
async function resetSchema(db: PGlite) {
  await db.exec("ROLLBACK").catch(() => undefined);
  await db.exec("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
}

async function playgroundExec(db: PGlite, sql: string): Promise<PlaygroundOutcome> {
  const started = performance.now();
  const ms = () => Math.round(performance.now() - started);
  const policy = checkPolicy(sql, { mode: "playground" });
  if (!policy.ok) return { ok: false, error: policy.error, position: policy.offset, ms: 0, statements: [] };

  const statements: PlaygroundStatement[] = [];
  // Run statement by statement so results line up with what the learner wrote
  // and an error can point at the statement that failed.
  for (const st of policy.statements) {
    const command = st.words[0]?.toUpperCase() ?? "?";
    try {
      const r = await db.query<unknown[]>(st.text, [], { rowMode: "array" });
      statements.push({
        command,
        affected: r.affectedRows ?? r.rows.length,
        result: r.fields.length ? toResultSet(r.fields, r.rows, MAX_ROWS) : null,
      });
    } catch (err) {
      // Some statements (e.g. several commands in a DO body) need the simple protocol.
      if (/cannot insert multiple commands/.test(String((err as Error).message))) {
        try {
          const results = await db.exec(st.text);
          const last = [...results].reverse().find((x) => x.fields.length);
          statements.push({ command, affected: results.at(-1)?.affectedRows ?? 0, result: last ? objectsToResultSet(last.fields, last.rows, MAX_ROWS) : null });
          continue;
        } catch (inner) {
          err = inner;
        }
      }
      const info = errorInfo(err);
      return { ok: false, error: info.error, position: info.position !== undefined ? info.position + st.start : st.start, ms: ms(), statements };
    }
  }
  return { ok: true, statements, ms: ms() };
}

const quoteIdent = (s: string) => `"${s.replace(/"/g, '""')}"`;
const quoteLit = (s: string) => `'${s.replace(/'/g, "''")}'`;

async function importTable(db: PGlite, table: string, columns: { name: string; type: string }[], rows: (string | null)[][]) {
  const ddl = `CREATE TABLE ${quoteIdent(table)} (${columns.map((c) => `${quoteIdent(c.name)} ${c.type}`).join(", ")})`;
  await db.exec(ddl);
  for (let i = 0; i < rows.length; i += 500) {
    const chunk = rows.slice(i, i + 500);
    const values = chunk
      .map((r) => `(${columns.map((c, k) => (r[k] === null || r[k] === "" ? "NULL" : `${quoteLit(r[k]!)}::${c.type}`)).join(", ")})`)
      .join(",\n");
    await db.exec(`INSERT INTO ${quoteIdent(table)} VALUES ${values}`);
  }
  return { rows: rows.length };
}

async function handle(msg: WorkerRequest): Promise<unknown> {
  const db = await getDb(msg.type.startsWith("pg-") ? "playground" : "sandbox");
  switch (msg.type) {
    case "run":
      return runSandboxed(asPg(db), msg.req);
    case "introspect":
      return introspectDataset(asPg(db), msg.setup);
    case "explain":
      return explainSandboxed(asPg(db), msg.setup, msg.sql);
    case "pg-load":
      await resetSchema(db);
      await db.exec(msg.setup);
      return true;
    case "pg-exec":
      return playgroundExec(db, msg.sql);
    case "pg-introspect":
      return introspect(asPg(db));
    case "pg-explain": {
      const policy = checkPolicy(msg.sql, { mode: "query" });
      if (!policy.ok) return { ok: false, error: policy.error };
      // EXPLAIN ANALYZE executes the statement: keep the playground's data untouched.
      await db.exec("BEGIN");
      try {
        const r = await db.query<{ "QUERY PLAN": unknown }>(`EXPLAIN (ANALYZE, COSTS, FORMAT JSON) ${policy.statements[0].text}`);
        const raw = r.rows[0]?.["QUERY PLAN"];
        return { ok: true, plan: typeof raw === "string" ? JSON.parse(raw) : raw, ms: 0 };
      } catch (err) {
        return { ok: false, ...errorInfo(err) };
      } finally {
        await db.exec("ROLLBACK").catch(() => undefined);
      }
    }
    case "pg-import":
      return importTable(db, msg.table, msg.columns, msg.rows);
  }
}

self.onmessage = async (e: MessageEvent<{ id: number; msg: WorkerRequest } | { type: "boot" }>) => {
  const data = e.data;
  if ("type" in data && data.type === "boot") {
    try {
      await getDb();
      self.postMessage({ type: "ready" });
    } catch (err) {
      self.postMessage({ type: "boot-error", error: (err as Error).message });
    }
    return;
  }
  const { id, msg } = data as { id: number; msg: WorkerRequest };
  try {
    const result = await handle(msg);
    self.postMessage({ id, ok: true, result });
  } catch (err) {
    self.postMessage({ id, ok: false, error: errorInfo(err).error });
  }
};

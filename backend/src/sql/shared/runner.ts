/**
 * Runs learner SQL against one dataset inside BEGIN … ROLLBACK. Shared by the
 * browser worker (instant "Run") and the server judge ("Submit"), so both see
 * identical semantics. Imports only sibling shared modules.
 *
 * The dataset itself is created inside the transaction, so every run starts
 * from exactly the same state and nothing (rows, tables, sequence values)
 * survives it: one warm Postgres instance serves every problem and every user.
 */
import { checkPolicy, type SqlMode } from "./policy";
import { objectsToResultSet, type ResultSet, toResultSet } from "./compare";

type Field = { name: string; dataTypeID: number };

/** The subset of PGlite's API the runner needs. */
export interface PgLike {
  exec(sql: string): Promise<{ rows: Record<string, unknown>[]; fields: Field[]; affectedRows?: number }[]>;
  query<T = unknown>(
    sql: string,
    params?: unknown[],
    opts?: { rowMode?: "array" | "object" }
  ): Promise<{ rows: T[]; fields: Field[]; affectedRows?: number }>;
}

export type RunRequest = {
  /** Schema + data for the dataset (trusted, author-written SQL). */
  setup: string;
  /** Learner SQL. */
  sql: string;
  mode: SqlMode;
  /** Mutation problems: queries whose output is the end state being graded. */
  checks?: string[];
  /** Rows kept per result; one more than this marks the result truncated. */
  maxRows?: number;
};

export type StatementSummary = { command: string; affected: number };

export type RunOutcome =
  | {
      ok: true;
      /** The query's result (query mode) or the last statement's result, if it returned rows. */
      output: ResultSet | null;
      statements: StatementSummary[];
      checks: ResultSet[];
      ms: number;
    }
  | {
      ok: false;
      phase: "policy" | "setup" | "query" | "check";
      error: string;
      /** Character offset into the learner's SQL, when Postgres reported one. */
      position?: number;
      ms: number;
    };

const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

function errorInfo(err: unknown): { message: string; position?: number } {
  const e = err as { message?: string; position?: string | number; detail?: string; hint?: string };
  let message = e?.message ?? String(err);
  if (e?.detail) message += `\nDetail: ${e.detail}`;
  if (e?.hint) message += `\nHint: ${e.hint}`;
  const pos = e?.position !== undefined ? Number(e.position) : NaN;
  return { message, position: Number.isFinite(pos) && pos > 0 ? pos - 1 : undefined };
}

async function rollback(db: PgLike) {
  try {
    await db.exec("ROLLBACK");
  } catch {
    /* no transaction open */
  }
}

export async function runSandboxed(db: PgLike, req: RunRequest): Promise<RunOutcome> {
  const started = now();
  const elapsed = () => Math.round((now() - started) * 10) / 10;
  const maxRows = req.maxRows ?? 1000;

  const policy = checkPolicy(req.sql, { mode: req.mode });
  if (!policy.ok) return { ok: false, phase: "policy", error: policy.error, position: policy.offset, ms: 0 };

  await db.exec("BEGIN");
  try {
    try {
      await db.exec(req.setup);
    } catch (err) {
      return { ok: false, phase: "setup", error: `Dataset failed to load: ${errorInfo(err).message}`, ms: elapsed() };
    }

    let output: ResultSet | null = null;
    let statements: StatementSummary[] = [];
    const userStarted = now();
    try {
      if (req.mode === "query") {
        const r = await db.query<unknown[]>(req.sql, [], { rowMode: "array" });
        output = toResultSet(r.fields, r.rows, maxRows);
        statements = [{ command: policy.statements[0].words[0]?.toUpperCase() ?? "QUERY", affected: r.rows.length }];
      } else {
        const results = await db.exec(req.sql);
        statements = policy.statements.map((s, i) => ({
          command: s.words[0]?.toUpperCase() ?? "?",
          affected: results[i]?.affectedRows ?? results[i]?.rows.length ?? 0,
        }));
        const last = [...results].reverse().find((r) => r.fields.length > 0);
        if (last) output = objectsToResultSet(last.fields, last.rows, maxRows);
      }
    } catch (err) {
      const info = errorInfo(err);
      return { ok: false, phase: "query", error: info.message, position: info.position, ms: elapsed() };
    }
    const userMs = Math.round((now() - userStarted) * 10) / 10;

    const checks: ResultSet[] = [];
    for (const check of req.checks ?? []) {
      try {
        const r = await db.query<unknown[]>(check, [], { rowMode: "array" });
        checks.push(toResultSet(r.fields, r.rows, maxRows));
      } catch (err) {
        return {
          ok: false,
          phase: "check",
          error: `After your statements, the grader could not read the result: ${errorInfo(err).message}`,
          ms: elapsed(),
        };
      }
    }
    return { ok: true, output, statements, checks, ms: userMs };
  } finally {
    await rollback(db);
  }
}

// ── Introspection (schema browser, ER diagram, autocomplete) ─────────────────

export type ColumnInfo = {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey: boolean;
  references?: { table: string; column: string };
  comment?: string | null;
};
export type TableInfo = { name: string; comment?: string | null; rowCount: number; columns: ColumnInfo[] };

const COLUMNS_SQL = `
SELECT c.relname AS tbl, obj_description(c.oid, 'pg_class') AS tbl_comment,
       a.attname AS col, format_type(a.atttypid, a.atttypmod) AS type, a.attnotnull AS not_null,
       col_description(c.oid, a.attnum) AS col_comment
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace AND n.nspname = 'public'
JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
WHERE c.relkind IN ('r', 'v', 'p')
ORDER BY c.relname, a.attnum`;

const KEYS_SQL = `
SELECT con.conrelid::regclass::text AS tbl, con.contype AS kind, a.attname AS col,
       con.confrelid::regclass::text AS ref_table, fa.attname AS ref_col
FROM pg_constraint con
JOIN pg_namespace n ON n.oid = con.connamespace AND n.nspname = 'public'
CROSS JOIN LATERAL unnest(con.conkey, con.confkey) AS k(attnum, fattnum)
JOIN pg_attribute a ON a.attrelid = con.conrelid AND a.attnum = k.attnum
LEFT JOIN pg_attribute fa ON fa.attrelid = con.confrelid AND fa.attnum = k.fattnum
WHERE con.contype IN ('p', 'f')`;

const quoteIdent = (s: string) => `"${s.replace(/"/g, '""')}"`;

/** Reads tables, columns, keys, comments and row counts of the public schema. */
export async function introspect(db: PgLike): Promise<TableInfo[]> {
  const cols = await db.query<{ tbl: string; tbl_comment: string | null; col: string; type: string; not_null: boolean; col_comment: string | null }>(
    COLUMNS_SQL
  );
  const keys = await db.query<{ tbl: string; kind: string; col: string; ref_table: string | null; ref_col: string | null }>(KEYS_SQL);

  const tables = new Map<string, TableInfo>();
  for (const r of cols.rows) {
    if (!tables.has(r.tbl)) tables.set(r.tbl, { name: r.tbl, comment: r.tbl_comment, rowCount: 0, columns: [] });
    tables.get(r.tbl)!.columns.push({ name: r.col, type: r.type, nullable: !r.not_null, primaryKey: false, comment: r.col_comment });
  }
  const unquote = (s: string) => s.replace(/^"(.*)"$/, "$1");
  for (const k of keys.rows) {
    const col = tables.get(unquote(k.tbl))?.columns.find((c) => c.name === k.col);
    if (!col) continue;
    if (k.kind === "p") col.primaryKey = true;
    else if (k.ref_table && k.ref_col) col.references = { table: unquote(k.ref_table), column: k.ref_col };
  }
  if (tables.size) {
    const names = [...tables.keys()];
    const counts = await db.query<{ t: string; n: number }>(
      names.map((t) => `SELECT ${`'${t.replace(/'/g, "''")}'`} AS t, count(*)::int AS n FROM ${quoteIdent(t)}`).join(" UNION ALL ")
    );
    for (const c of counts.rows) tables.get(c.t)!.rowCount = Number(c.n);
  }
  return [...tables.values()];
}

/** Introspects a dataset without keeping it: BEGIN, load, read, ROLLBACK. */
export async function introspectDataset(db: PgLike, setup: string): Promise<TableInfo[]> {
  await db.exec("BEGIN");
  try {
    await db.exec(setup);
    return await introspect(db);
  } finally {
    await rollback(db);
  }
}

// ── EXPLAIN (plan viewer) ─────────────────────────────────────────────────────

export type PlanOutcome = { ok: true; plan: unknown; ms: number } | { ok: false; error: string; position?: number };

/** EXPLAIN ANALYZE of a single read query against a dataset, rolled back afterwards. */
export async function explainSandboxed(db: PgLike, setup: string, sql: string): Promise<PlanOutcome> {
  const policy = checkPolicy(sql, { mode: "query" });
  if (!policy.ok) return { ok: false, error: policy.error, position: policy.offset };
  const stmt = policy.statements[0];
  await db.exec("BEGIN");
  try {
    await db.exec(setup);
    const prefix = "EXPLAIN (ANALYZE, COSTS, VERBOSE false, BUFFERS false, FORMAT JSON) ";
    const started = now();
    try {
      const r = await db.query<{ "QUERY PLAN": unknown }>(prefix + stmt.text);
      const raw = r.rows[0]?.["QUERY PLAN"];
      const plan = typeof raw === "string" ? JSON.parse(raw) : raw;
      return { ok: true, plan, ms: Math.round(now() - started) };
    } catch (err) {
      const info = errorInfo(err);
      return {
        ok: false,
        error: info.message,
        position: info.position !== undefined ? Math.max(0, info.position - prefix.length) + stmt.start : undefined,
      };
    }
  } finally {
    await rollback(db);
  }
}

import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { checkPolicy, lineColAt, splitStatements } from "../src/sql/shared/policy";
import { compareResults, normalizeValue, PGLITE_PARSERS, ResultSet } from "../src/sql/shared/compare";
import { introspectDataset, runSandboxed } from "../src/sql/shared/runner";
import { gradeRun } from "../src/sql/shared/grade";
import { SqlJudgePool } from "../src/sql/pool";
import { judgeSql } from "../src/sql/judge";
import { loadSqlBuild, loadSqlCatalog, loadSqlProblem, loadSqlSolution } from "../scripts/sql";

const rs = (columns: string[], rows: (string | null)[][], types = columns.map(() => 25)): ResultSet => ({ columns, types, rows });

describe("SQL policy", () => {
  it("splits statements, ignoring semicolons in strings, comments and dollar quotes", () => {
    const sql = `SELECT 'a;b' AS x; -- c;d\n/* e; /* nested; */ f */ SELECT $$g;h$$, "i;j" FROM t; SELECT E'k\\';l'`;
    const st = splitStatements(sql);
    expect(st).toHaveLength(3);
    expect(st[1].words).toEqual(["select", "from", "t"]);
  });

  it("allows CASE … END and ordinary queries", () => {
    expect(checkPolicy("SELECT CASE WHEN a > 1 THEN 'x' ELSE 'y' END FROM t;", { mode: "query" }).ok).toBe(true);
    expect(checkPolicy("WITH x AS (SELECT 1) SELECT * FROM x", { mode: "query" }).ok).toBe(true);
  });

  it("refuses statements that would escape the transaction or touch the server", () => {
    const bad = [
      "COMMIT",
      "end",
      "ROLLBACK",
      "BEGIN; SELECT 1",
      "SET search_path = x",
      "COPY t TO '/tmp/x'",
      "SELECT pg_sleep(10)",
      "SELECT pg_read_file('/etc/passwd')",
      "CREATE EXTENSION dblink",
      "CREATE OR REPLACE FUNCTION f() RETURNS int AS $$ SELECT 1 $$ LANGUAGE sql",
      "DO $$ BEGIN LOOP END LOOP; END $$",
      "PREPARE p AS SELECT 1",
      "EXPLAIN SELECT 1",
    ];
    for (const sql of bad) expect(checkPolicy(sql, { mode: "mutation" }).ok, sql).toBe(false);
  });

  it("query problems take exactly one read statement", () => {
    expect(checkPolicy("SELECT 1; SELECT 2", { mode: "query" }).ok).toBe(false);
    expect(checkPolicy("DELETE FROM t", { mode: "query" }).ok).toBe(false);
    expect(checkPolicy("INSERT INTO t VALUES (1); UPDATE t SET a = 2", { mode: "mutation" }).ok).toBe(true);
  });

  it("the playground allows transactions but not server functions", () => {
    expect(checkPolicy("BEGIN; INSERT INTO t VALUES (1); COMMIT;", { mode: "playground" }).ok).toBe(true);
    expect(checkPolicy("SELECT pg_sleep(1)", { mode: "playground" }).ok).toBe(false);
  });

  it("maps offsets to editor positions", () => {
    expect(lineColAt("SELECT\n  nme", 9)).toEqual({ line: 2, column: 3 });
  });
});

describe("result comparison", () => {
  it("normalises numbers, booleans, dates and NULL", () => {
    expect(normalizeValue(2, 23)).toBe(normalizeValue("2.00", 1700));
    expect(normalizeValue(1 / 3, 701)).toBe("0.3333");
    expect(normalizeValue(true, 16)).toBe("true");
    expect(normalizeValue(new Date("2024-03-01T00:00:00Z"), 1082)).toBe("2024-03-01");
    expect(normalizeValue(null, 25)).toBeNull();
    expect(normalizeValue("NULL", 25)).toBe("NULL");
  });

  it("ignores column order but not column names", () => {
    const want = rs(["a", "b"], [["1", "x"]]);
    expect(compareResults(want, rs(["b", "a"], [["x", "1"]]), true).ok).toBe(true);
    const wrong = compareResults(want, rs(["a", "c"], [["1", "x"]]), true);
    expect(wrong.ok).toBe(false);
    expect(wrong.reason).toBe("columns");
    expect(compareResults(want, rs(["a", "a"], [["1", "1"]]), true).message).toMatch(/duplicate column/);
  });

  it("compares unordered results as multisets", () => {
    const want = rs(["n"], [["1"], ["1"], ["2"]]);
    expect(compareResults(want, rs(["n"], [["2"], ["1"], ["1"]]), false).ok).toBe(true);
    const r = compareResults(want, rs(["n"], [["2"], ["1"], ["2"]]), false);
    expect(r.ok).toBe(false);
    expect(r.expectedMarks).toContain("missing");
    expect(r.actualMarks).toContain("extra");
  });

  it("reports wrong order only when order is graded", () => {
    const want = rs(["n"], [["1"], ["2"]]);
    const got = rs(["n"], [["2"], ["1"]]);
    expect(compareResults(want, got, false).ok).toBe(true);
    const r = compareResults(want, got, true);
    expect(r.reason).toBe("order");
    expect(r.firstMismatch).toBe(0);
  });

  it("keeps NULL distinct from the string 'NULL'", () => {
    expect(compareResults(rs(["a"], [[null]]), rs(["a"], [["NULL"]]), false).ok).toBe(false);
  });
});

describe("sandboxed runs (in-process PGlite)", () => {
  let db: PGlite;
  const setup = `CREATE TABLE t (id SERIAL PRIMARY KEY, name TEXT NOT NULL);
    INSERT INTO t (name) VALUES ('a'), ('b');`;
  const checks = ["SELECT id, name FROM t ORDER BY id"];

  beforeAll(async () => {
    db = new PGlite({ parsers: PGLITE_PARSERS });
    await db.waitReady;
  }, 30_000);
  afterAll(async () => {
    await db.close();
  });

  it("rolls everything back, including sequences, so reruns are identical", async () => {
    const first = await runSandboxed(db, { setup, sql: "INSERT INTO t (name) VALUES ('c')", mode: "mutation", checks });
    const second = await runSandboxed(db, { setup, sql: "INSERT INTO t (name) VALUES ('c')", mode: "mutation", checks });
    expect(first.ok && second.ok).toBe(true);
    if (first.ok && second.ok) expect(second.checks).toEqual(first.checks);
    const leftover = await db.query<{ n: number }>("SELECT count(*)::int AS n FROM pg_tables WHERE schemaname = 'public'");
    expect(leftover.rows[0].n).toBe(0);
  });

  it("dates and timestamps come out the same in every machine time zone", async () => {
    const r = await runSandboxed(db, {
      setup: "",
      sql: "SELECT DATE '2025-02-01' AS d, TIMESTAMP '2025-02-01 09:00:00' AS ts, TIMESTAMP '2025-12-31 23:59:59.5' AS late",
      mode: "query",
      checks: [],
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.output?.rows[0]).toEqual(["2025-02-01", "2025-02-01 09:00:00", "2025-12-31 23:59:59.5"]);
  });

  it("a do-nothing answer fails a mutation problem (the bug in naive graders)", async () => {
    const ref = await runSandboxed(db, { setup, sql: "DELETE FROM t WHERE name = 'a'", mode: "mutation", checks });
    const noop = await runSandboxed(db, { setup, sql: "SELECT 1 WHERE false", mode: "mutation", checks });
    if (!ref.ok) throw new Error(ref.error);
    expect(gradeRun(noop, { checks: ref.checks }, { mode: "mutation", ordered: false }).passed).toBe(false);
  });

  it("reports Postgres errors with a position in the learner's SQL", async () => {
    const r = await runSandboxed(db, { setup, sql: "SELECT nme FROM t", mode: "query" });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.phase).toBe("query");
      expect(r.position).toBe(7);
    }
  });

  it("introspects tables, keys and row counts without keeping the data", async () => {
    const tables = await introspectDataset(db, setup);
    expect(tables).toHaveLength(1);
    expect(tables[0].rowCount).toBe(2);
    expect(tables[0].columns.find((c) => c.name === "id")?.primaryKey).toBe(true);
  });
});

describe("SQL judge (worker pool)", () => {
  let pool: SqlJudgePool;
  beforeAll(() => {
    pool = new SqlJudgePool(2, 1500);
    pool.warm();
  });
  afterAll(async () => {
    await pool.close();
  });

  it("kills a runaway query and keeps serving", async () => {
    const setup = "CREATE TABLE t (n INT);";
    const slow = await pool.run({ setup, sql: "SELECT count(*) FROM generate_series(1, 1e10)", mode: "query" });
    expect(slow.ok).toBe(false);
    if (!slow.ok) expect(slow.phase).toBe("timeout");
    const ok = await pool.run({ setup, sql: "SELECT 1 AS one", mode: "query" });
    expect(ok.ok).toBe(true);
  }, 30_000);

  it("rejects an answer hard-coded to the sample dataset", async () => {
    const slug = "top-earner-per-department";
    const p = loadSqlProblem(slug);
    const built = loadSqlBuild(slug)!;
    const sample = built.datasets[0].expected.output!;
    const values = sample.rows.map((r) => `(${r.map((c) => (c === null ? "NULL" : `'${c}'`)).join(", ")})`).join(", ");
    const hardcoded = `SELECT * FROM (VALUES ${values}) AS v(${sample.columns.join(", ")})`;
    const spec = { mode: p.mode, ordered: p.ordered, checks: p.checks, datasets: built.datasets };

    const sampleOnly = await judgeSql({ ...spec, datasets: built.datasets.slice(0, 1) }, hardcoded, pool);
    expect(sampleOnly.status).toBe("ACCEPTED");
    const full = await judgeSql(spec, hardcoded, pool);
    expect(full.status).toBe("WRONG_ANSWER");
    expect(full.datasets.at(-1)?.hidden).toBe(true);
  }, 30_000);

  it("accepts every catalog problem's reference solution and rejects a no-op", async () => {
    const slugs = loadSqlCatalog().chapters.flatMap((c) => c.problems);
    expect(slugs.length).toBeGreaterThan(0);
    for (const slug of slugs) {
      const built = loadSqlBuild(slug);
      expect(built, `${slug} is not built`).not.toBeNull();
      const p = loadSqlProblem(slug);
      const spec = { mode: p.mode, ordered: p.ordered, checks: p.checks, datasets: built!.datasets };
      const good = await judgeSql(spec, loadSqlSolution(slug), pool);
      expect(good.status, `${slug}: ${good.message}`).toBe("ACCEPTED");
      const noop = await judgeSql(spec, "SELECT 1 AS nothing WHERE false", pool);
      expect(noop.status, slug).not.toBe("ACCEPTED");
    }
  }, 120_000);
});

describe("SQL catalog files", () => {
  it("every catalog problem folder has a problem.json and solution.sql", () => {
    for (const slug of loadSqlCatalog().chapters.flatMap((c) => c.problems)) {
      const dir = path.join(__dirname, "..", "sql", "problems", slug);
      expect(fs.existsSync(path.join(dir, "problem.json")), slug).toBe(true);
      expect(fs.existsSync(path.join(dir, "solution.sql")), slug).toBe(true);
    }
  });
});

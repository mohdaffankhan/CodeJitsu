/**
 * SQL lab authoring pipeline (see sql/README.md).
 *
 *   npm run sql:build                       build + check every problem in sql/catalog.json
 *   npm run sql:build -- --only a,b         just these slugs
 *   npm run sql:verify                      re-judge every built solution through the worker pool
 *
 * build: assembles each dataset (schema + rows), runs the reference solution on
 * it inside the same sandbox learners use, and writes build.json with the
 * expected results. It refuses problems that a do-nothing or hard-coded answer
 * could pass.
 */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { PGlite } from "@electric-sql/pglite";
import { runSandboxed } from "../src/sql/shared/runner";
import { checkPolicy } from "../src/sql/shared/policy";
import { compareResults, PGLITE_PARSERS, ResultSet } from "../src/sql/shared/compare";
import { gradeRun } from "../src/sql/shared/grade";
import type { SqlDataset } from "../src/sql/shared/types";

export const SQL_DIR = path.resolve(__dirname, "..", "sql");
export const SQL_PROBLEMS_DIR = path.join(SQL_DIR, "problems");
export const SQL_DATABASES_DIR = path.join(SQL_DIR, "databases");

export const SQL_DATABASES = ["shop", "company"] as const;

const problemSchema = z
  .object({
    title: z.string().min(3).max(100),
    difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
    tags: z.array(z.string()).min(1),
    description: z.string().min(20),
    hints: z.array(z.string()).default([]),
    editorial: z.string().min(20),
    mode: z.enum(["query", "mutation"]),
    ordered: z.boolean(),
    checks: z.array(z.string()).default([]),
    database: z.enum(SQL_DATABASES).optional(),
    seeds: z.array(z.number().int().min(0)).optional(),
    starter: z.string().optional(),
    allowEmptySample: z.boolean().default(false),
    allowSameHidden: z.boolean().default(false),
  })
  .strict();

export type SqlProblemFile = z.infer<typeof problemSchema>;

export type SqlCatalog = {
  chapters: { title: string; track: "lesson" | "challenge"; description?: string; problems: string[] }[];
};

export type SqlBuild = { datasets: SqlDataset[] };

export const loadSqlCatalog = (): SqlCatalog => JSON.parse(fs.readFileSync(path.join(SQL_DIR, "catalog.json"), "utf8"));

export function loadSqlProblem(slug: string): SqlProblemFile {
  const file = path.join(SQL_PROBLEMS_DIR, slug, "problem.json");
  const parsed = problemSchema.safeParse(JSON.parse(fs.readFileSync(file, "utf8")));
  if (!parsed.success) {
    throw new Error(parsed.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`).join("; "));
  }
  return parsed.data;
}

export const loadSqlSolution = (slug: string) => fs.readFileSync(path.join(SQL_PROBLEMS_DIR, slug, "solution.sql"), "utf8").trim();

export function loadSqlBuild(slug: string): SqlBuild | null {
  const file = path.join(SQL_PROBLEMS_DIR, slug, "build.json");
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
}

type Generator = { generate: (seed: number) => string };
const loadGenerator = (file: string): Generator | null => (fs.existsSync(file) ? (require(file) as Generator) : null);

export function databaseSetup(db: string, seed = 0): string {
  const dir = path.join(SQL_DATABASES_DIR, db);
  const gen = loadGenerator(path.join(dir, "data.ts"));
  if (!gen) throw new Error(`Database ${db} has no data.ts`);
  return `${fs.readFileSync(path.join(dir, "schema.sql"), "utf8").trim()}\n\n${gen.generate(seed)}`;
}

/** Every dataset's full setup SQL, sample first. */
export function datasetSetups(slug: string, p: SqlProblemFile): string[] {
  const dir = path.join(SQL_PROBLEMS_DIR, slug);
  const schemaFile = p.database ? path.join(SQL_DATABASES_DIR, p.database, "schema.sql") : path.join(dir, "schema.sql");
  if (!fs.existsSync(schemaFile)) throw new Error(`No schema: set "database" or add schema.sql`);
  const schema = fs.readFileSync(schemaFile, "utf8").trim();
  const gen = loadGenerator(p.database ? path.join(SQL_DATABASES_DIR, p.database, "data.ts") : path.join(dir, "data.ts"));

  const data: string[] = [];
  if (gen) for (const seed of p.seeds ?? [0, 1, 2, 3]) data.push(gen.generate(seed));
  else if (p.seeds) throw new Error(`"seeds" needs a data.ts generator`);
  const dataDir = path.join(dir, "data");
  if (fs.existsSync(dataDir)) {
    for (const f of fs.readdirSync(dataDir).filter((f) => f.endsWith(".sql")).sort()) {
      data.push(fs.readFileSync(path.join(dataDir, f), "utf8").trim());
    }
  }
  if (data.length < 2) throw new Error(`Need at least 2 datasets (1 sample + hidden), found ${data.length}`);
  return data.map((d) => `${schema}\n\n${d}\n`);
}

const describe = (r: ResultSet | undefined) => (r ? `${r.rows.length} rows × [${r.columns.join(", ")}]` : "nothing");

type BuildReport = { slug: string; ok: boolean; errors: string[]; warnings: string[]; summary?: string };

export async function buildProblem(db: PGlite, slug: string): Promise<BuildReport> {
  const errors: string[] = [];
  const warnings: string[] = [];
  const report = (summary?: string): BuildReport => ({ slug, ok: errors.length === 0, errors, warnings, summary });

  let p: SqlProblemFile;
  let solution: string;
  let setups: string[];
  try {
    p = loadSqlProblem(slug);
    solution = loadSqlSolution(slug);
    setups = datasetSetups(slug, p);
  } catch (err) {
    errors.push((err as Error).message);
    return report();
  }

  const policy = checkPolicy(solution, { mode: p.mode });
  if (!policy.ok) errors.push(`solution.sql violates the ${p.mode} policy: ${policy.error}`);
  if (p.mode === "mutation" && p.checks.length === 0) errors.push(`mutation problems need "checks"`);
  if (p.mode === "query" && p.checks.length) errors.push(`"checks" are only for mutation problems`);
  if (p.ordered && !/order\s+by/i.test(solution)) warnings.push(`ordered: true but the solution has no ORDER BY`);
  if (errors.length) return report();

  const datasets: SqlDataset[] = [];
  for (const [i, setup] of setups.entries()) {
    const run = await runSandboxed(db as never, { setup, sql: solution, mode: p.mode, checks: p.checks, maxRows: 5000 });
    if (!run.ok) {
      errors.push(`dataset ${i}: solution failed (${run.phase}): ${run.error}`);
      continue;
    }
    if (run.output?.truncated) errors.push(`dataset ${i}: result is too large`);
    const expected = p.mode === "query" ? { output: run.output ?? { columns: [], types: [], rows: [] } } : { checks: run.checks };
    datasets.push({ setup, expected });

    if (p.mode === "mutation") {
      // A do-nothing answer must not pass: the checked state has to change.
      const untouched = await runSandboxed(db as never, { setup, sql: "SELECT 1 WHERE false", mode: "mutation", checks: p.checks });
      if (untouched.ok && gradeRun(untouched, expected, { mode: "mutation", ordered: false }).passed) {
        errors.push(`dataset ${i}: the checks look the same before and after the solution, so doing nothing would pass`);
      }
    }
  }
  if (errors.length) return report();

  const sample = datasets[0].expected;
  if (p.mode === "query") {
    const rows = sample.output!.rows.length;
    if (rows === 0 && !p.allowEmptySample) errors.push(`the sample result is empty (set allowEmptySample if intended)`);
    if (rows > 60) warnings.push(`the sample result has ${rows} rows; keep it short enough to read`);
    if (!p.allowSameHidden && datasets.slice(1).every((d) => compareResults(d.expected.output!, sample.output!, p.ordered).ok)) {
      errors.push(`every hidden dataset gives the same result as the sample, so a hard-coded answer would pass`);
    }
    // A trivially empty query must fail on at least one dataset.
    if (datasets.every((d) => d.expected.output!.rows.length === 0)) errors.push(`every dataset's expected result is empty`);
  } else if (!p.allowSameHidden) {
    const same = datasets.slice(1).every((d) => d.expected.checks!.every((c, k) => compareResults(c, sample.checks![k], false).ok));
    if (same) errors.push(`every hidden dataset ends in the same state as the sample`);
  }
  if (errors.length) return report();

  fs.writeFileSync(path.join(SQL_PROBLEMS_DIR, slug, "build.json"), JSON.stringify({ datasets } satisfies SqlBuild));
  const shown = p.mode === "query" ? describe(sample.output) : sample.checks!.map(describe).join(" | ");
  return report(`${datasets.length} datasets, sample: ${shown}`);
}

function parseOnly(argv: string[]): string[] | null {
  const i = argv.indexOf("--only");
  return i >= 0 && argv[i + 1] ? argv[i + 1].split(",").map((s) => s.trim()).filter(Boolean) : null;
}

async function build(only: string[] | null) {
  const catalog = loadSqlCatalog();
  const inCatalog = catalog.chapters.flatMap((c) => c.problems);
  const slugs = only ?? inCatalog;
  const db = new PGlite({ parsers: PGLITE_PARSERS });
  await db.waitReady;

  let failed = 0;
  for (const slug of slugs) {
    if (!fs.existsSync(path.join(SQL_PROBLEMS_DIR, slug))) {
      console.log(`✗ ${slug}: folder sql/problems/${slug} not found`);
      failed++;
      continue;
    }
    const r = await buildProblem(db, slug);
    if (!r.ok) failed++;
    console.log(`${r.ok ? "✓" : "✗"} ${slug}${r.summary ? `  (${r.summary})` : ""}`);
    for (const e of r.errors) console.log(`    error: ${e}`);
    for (const w of r.warnings) console.log(`    warn:  ${w}`);
    if (!inCatalog.includes(slug)) console.log(`    warn:  not listed in sql/catalog.json`);
  }
  if (!only) {
    const folders = fs.readdirSync(SQL_PROBLEMS_DIR).filter((f) => fs.statSync(path.join(SQL_PROBLEMS_DIR, f)).isDirectory());
    for (const f of folders.filter((f) => !inCatalog.includes(f))) console.log(`  note: sql/problems/${f} is not in catalog.json`);
  }
  console.log(`\n${slugs.length - failed}/${slugs.length} built`);
  await db.close();
  process.exit(failed ? 1 : 0);
}

async function verify(only: string[] | null) {
  const { SqlJudgePool } = await import("../src/sql/pool");
  const { judgeSql } = await import("../src/sql/judge");
  const pool = new SqlJudgePool(2, 5000);
  pool.warm();
  const slugs = only ?? loadSqlCatalog().chapters.flatMap((c) => c.problems);
  let failed = 0;
  for (const slug of slugs) {
    const p = loadSqlProblem(slug);
    const built = loadSqlBuild(slug);
    if (!built) {
      console.log(`✗ ${slug}: not built`);
      failed++;
      continue;
    }
    const spec = { mode: p.mode, ordered: p.ordered, checks: p.checks, datasets: built.datasets };
    const good = await judgeSql(spec, loadSqlSolution(slug), pool);
    const noop = await judgeSql(spec, p.mode === "query" ? "SELECT 1 AS nothing WHERE false" : "SELECT 1 WHERE false", pool);
    const ok = good.status === "ACCEPTED" && noop.status !== "ACCEPTED";
    if (!ok) failed++;
    console.log(`${ok ? "✓" : "✗"} ${slug}  solution=${good.status} noop=${noop.status}${ok ? "" : `  ${good.message}`}`);
  }
  console.log(`\n${slugs.length - failed}/${slugs.length} verified`);
  await pool.close();
  process.exit(failed ? 1 : 0);
}

/** Prints each dataset's expected result (from build.json) so authors can eyeball them. */
function show(only: string[] | null) {
  for (const slug of only ?? []) {
    const built = loadSqlBuild(slug);
    if (!built) {
      console.log(`${slug}: not built`);
      continue;
    }
    console.log(`\n=== ${slug}`);
    built.datasets.forEach((d, i) => {
      const sets = d.expected.output ? [d.expected.output] : d.expected.checks ?? [];
      for (const r of sets) {
        console.log(`-- dataset ${i}${i === 0 ? " (sample)" : ""}: ${r.rows.length} rows`);
        console.log("   " + r.columns.join(" | "));
        for (const row of r.rows.slice(0, 15)) console.log("   " + row.map((c) => (c === null ? "NULL" : c)).join(" | "));
        if (r.rows.length > 15) console.log(`   … ${r.rows.length - 15} more`);
      }
    });
  }
}

if (require.main === module) {
  const [cmd, ...rest] = process.argv.slice(2);
  const only = parseOnly(rest);
  if (cmd === "show") {
    show(only);
    process.exit(0);
  }
  const run = cmd === "build" ? build : cmd === "verify" ? verify : null;
  if (!run) {
    console.error("usage: ts-node scripts/sql.ts <build|verify|show> [--only slug,slug]");
    process.exit(2);
  }
  run(only).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

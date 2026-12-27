/**
 * Seeds the problem catalog from backend/problems/ (see problems/README.md):
 * an admin account, every problem with its generated starter code and tests,
 * and the featured playlists. Safe to re-run: everything is upserted by slug.
 *
 *   npm run db:seed
 *
 * Problems are only seeded once `npm run problems:build` has produced their
 * tests.json; run `npm run problems:verify` to check them on Codebox.
 */
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { config as loadEnv } from "dotenv";
import { PrismaClient, UserRole, Prisma } from "../src/generated/prisma";
import { CODE_LANGUAGES, starterCode } from "../src/problems/codegen";
import { inputLabels, Signature } from "../src/problems/signature";
import { loadProblem, loadSolutions, loadTests, PROBLEMS_DIR } from "../scripts/problems";
import {
  databaseSetup,
  loadSqlBuild,
  loadSqlCatalog,
  loadSqlProblem,
  loadSqlSolution,
  SQL_DATABASES,
  SQL_DATABASES_DIR,
  SQL_PROBLEMS_DIR,
} from "../scripts/sql";
import type { SqlSpec } from "../src/sql/shared/types";

loadEnv();
const db = new PrismaClient();

type Catalog = { sections: { title: string; problems: string[] }[] };
type PlaylistFile = { title: string; description: string; problems: string[] }[];

/** "nums = [2,7,11,15]\ntarget = 9": how an example's input is shown to students. */
function displayInput(sig: Signature, input: string): string {
  const labels = inputLabels(sig);
  return input
    .split("\n")
    .map((line, i) => `${labels[i] ?? `arg${i + 1}`} = ${line}`)
    .join("\n");
}

async function seedProblem(slug: string, position: number, adminId: string): Promise<boolean> {
  if (!fs.existsSync(path.join(PROBLEMS_DIR, slug, "tests.json"))) {
    console.warn(`  skip ${slug}: no tests.json (run npm run problems:build)`);
    return false;
  }
  const p = loadProblem(slug);
  const solutions = loadSolutions(slug);
  const tests = loadTests(slug);
  const samples = tests.filter((t) => t.isSample);

  const examples = p.examples.map((e, i) => ({
    input: samples[i] ? displayInput(p.signature, samples[i].input) : "",
    output: samples[i]?.output ?? "",
    ...(e.explanation ? { explanation: e.explanation } : {}),
  }));

  const data = {
    title: p.title,
    slug,
    position,
    difficulty: p.difficulty,
    tags: p.tags,
    description: p.description,
    constraints: p.constraints,
    hints: p.hints,
    editorial: p.editorial,
    signature: p.signature as Prisma.InputJsonValue,
    examples: examples as Prisma.InputJsonValue,
    codeSnippets: Object.fromEntries(CODE_LANGUAGES.map((l) => [l, starterCode(p.signature, l)])),
    referenceSolutions: solutions,
  };

  // Match by slug, falling back to title so older hand-made rows are adopted.
  const existing =
    (await db.problem.findUnique({ where: { slug }, select: { id: true } })) ??
    (await db.problem.findUnique({ where: { title: p.title }, select: { id: true } }));

  await db.$transaction(async (tx) => {
    const row = existing
      ? await tx.problem.update({ where: { id: existing.id }, data })
      : await tx.problem.create({ data: { ...data, userId: adminId } });
    await tx.testCase.deleteMany({ where: { problemId: row.id } });
    await tx.testCase.createMany({
      data: tests.map((t) => ({ problemId: row.id, input: t.input, output: t.output, isSample: t.isSample })),
    });
  });
  return true;
}

/** SQL problems start after the code catalog so the two position ranges never interleave. */
const SQL_POSITION_BASE = 10_000;

async function seedSqlProblem(
  slug: string,
  position: number,
  chapter: { title: string; track: "lesson" | "challenge"; description?: string; index: number },
  adminId: string
): Promise<boolean> {
  const built = loadSqlBuild(slug);
  if (!built) {
    console.warn(`  skip sql/${slug}: no build.json (run npm run sql:build)`);
    return false;
  }
  const p = loadSqlProblem(slug);
  const solution = loadSqlSolution(slug);
  const schemaFile = p.database
    ? path.join(SQL_DATABASES_DIR, p.database, "schema.sql")
    : path.join(SQL_PROBLEMS_DIR, slug, "schema.sql");
  const spec: SqlSpec = {
    mode: p.mode,
    ordered: p.ordered,
    checks: p.checks,
    database: p.database ?? null,
    track: chapter.track,
    chapter: chapter.title,
    chapterIndex: chapter.index,
    chapterDescription: chapter.description ?? null,
    starter: p.starter ?? "-- Write your query below\n",
    schema: fs.readFileSync(schemaFile, "utf8").trim(),
    datasets: built.datasets,
  };
  const data = {
    title: p.title,
    slug,
    position,
    kind: "SQL" as const,
    difficulty: p.difficulty,
    tags: p.tags,
    description: p.description,
    constraints: [],
    hints: p.hints,
    editorial: p.editorial,
    examples: [] as Prisma.InputJsonValue,
    codeSnippets: { SQL: spec.starter },
    referenceSolutions: { SQL: solution },
    sqlSpec: spec as unknown as Prisma.InputJsonValue,
  };
  const existing = await db.problem.findUnique({ where: { slug }, select: { id: true } });
  if (existing) await db.problem.update({ where: { id: existing.id }, data });
  else await db.problem.create({ data: { ...data, userId: adminId } });
  return true;
}

async function seedSql(adminId: string) {
  for (const name of SQL_DATABASES) {
    const meta = JSON.parse(fs.readFileSync(path.join(SQL_DATABASES_DIR, name, "meta.json"), "utf8"));
    const row = { title: meta.title, description: meta.description, position: meta.position ?? 0, setup: databaseSetup(name, 0) };
    await db.sqlDatabase.upsert({ where: { name }, update: row, create: { name, ...row } });
  }
  console.log(`SQL databases: ${SQL_DATABASES.length}`);

  const catalog = loadSqlCatalog();
  let seeded = 0;
  let total = 0;
  for (const [index, chapter] of catalog.chapters.entries()) {
    for (const slug of chapter.problems) {
      total++;
      try {
        if (await seedSqlProblem(slug, SQL_POSITION_BASE + total, { ...chapter, index }, adminId)) seeded++;
      } catch (err) {
        console.error(`  ✗ sql/${slug}: ${(err as Error).message}`);
      }
    }
  }
  console.log(`SQL problems: ${seeded}/${total} seeded`);
}

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@codejitsu.dev";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "Admin123";
  const admin = await db.user.upsert({
    where: { email },
    update: { role: UserRole.ADMIN },
    create: { email, name: "CodeJitsu", role: UserRole.ADMIN, password: await bcrypt.hash(password, 10) },
  });

  const catalog: Catalog = JSON.parse(fs.readFileSync(path.join(PROBLEMS_DIR, "catalog.json"), "utf8"));
  const slugs = catalog.sections.flatMap((s) => s.problems);
  let seeded = 0;
  for (const [i, slug] of slugs.entries()) {
    try {
      if (await seedProblem(slug, i + 1, admin.id)) seeded++;
    } catch (err) {
      console.error(`  ✗ ${slug}: ${(err as Error).message}`);
    }
  }
  console.log(`Problems: ${seeded}/${slugs.length} seeded`);
  await seedSql(admin.id);

  const playlists: PlaylistFile = [
    ...JSON.parse(fs.readFileSync(path.join(PROBLEMS_DIR, "playlists.json"), "utf8")),
    ...(fs.existsSync(path.join(SQL_PROBLEMS_DIR, "..", "playlists.json"))
      ? JSON.parse(fs.readFileSync(path.join(SQL_PROBLEMS_DIR, "..", "playlists.json"), "utf8"))
      : []),
  ];
  for (const pl of playlists) {
    const rows = await db.problem.findMany({ where: { slug: { in: pl.problems } }, select: { id: true, slug: true } });
    const idBySlug = new Map(rows.map((r) => [r.slug, r.id]));
    const playlist = await db.playlist.upsert({
      where: { title_userId: { title: pl.title, userId: admin.id } },
      update: { description: pl.description, isPublic: true },
      create: { title: pl.title, description: pl.description, isPublic: true, userId: admin.id },
    });
    await db.problemInPlaylist.deleteMany({ where: { playlistId: playlist.id } });
    await db.problemInPlaylist.createMany({
      data: pl.problems
        .map((slug, position) => ({ playlistId: playlist.id, problemId: idBySlug.get(slug)!, position }))
        .filter((r) => r.problemId),
    });
    console.log(`Playlist "${pl.title}": ${idBySlug.size}/${pl.problems.length} problems`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

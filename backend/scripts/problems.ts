/**
 * Problem catalog tooling.
 *
 *   npm run problems:build  [-- --only slug1,slug2]
 *     Validates every problems/<slug>/problem.json, generates hidden test inputs
 *     with tests.py, computes expected outputs by running the Python reference
 *     solution locally through the real driver, and writes tests.json.
 *
 *   npm run problems:verify [-- --only slug1,slug2] [--lang PYTHON,JAVA]
 *     Runs every reference solution (all languages) through Codebox against
 *     tests.json. This is what proves the generated drivers work everywhere.
 */
import { spawnSync } from "node:child_process";
// A full verify queues hundreds of runs; allow each batch to wait its turn.
process.env.CODEBOX_POLL_TIMEOUT_MS ??= "300000";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { SignatureSchema } from "../src/problems/signature";
import { buildProgram, CODE_LANGUAGES, CodeLanguage, encodeInput } from "../src/problems/codegen";

export const PROBLEMS_DIR = path.resolve(__dirname, "../problems");

export const SOLUTION_FILES: Record<CodeLanguage, string> = {
  PYTHON: "solution.py",
  JAVASCRIPT: "solution.js",
  JAVA: "Solution.java",
  CPP: "solution.cpp",
};

export const ProblemFileSchema = z.object({
  title: z.string().min(3).max(80),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  tags: z.array(z.string().regex(/^[a-z0-9-]+$/)).min(1).max(5),
  description: z.string().min(40),
  constraints: z.array(z.string()).min(1),
  hints: z.array(z.string()).min(1).max(4),
  editorial: z.string().min(80),
  signature: SignatureSchema,
  examples: z
    .array(z.object({ input: z.array(z.unknown()), explanation: z.string().optional() }))
    .min(1)
    .max(4),
});
export type ProblemFile = z.infer<typeof ProblemFileSchema>;

export type StoredTest = { input: string; output: string; isSample: boolean };

export function listProblemSlugs(only?: string[]): string[] {
  const slugs = fs
    .readdirSync(PROBLEMS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(PROBLEMS_DIR, d.name, "problem.json")))
    .map((d) => d.name)
    .sort();
  return only?.length ? slugs.filter((s) => only.includes(s)) : slugs;
}

export function loadProblem(slug: string): ProblemFile {
  const raw = JSON.parse(fs.readFileSync(path.join(PROBLEMS_DIR, slug, "problem.json"), "utf8"));
  const parsed = ProblemFileSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
  }
  return parsed.data;
}

export function loadSolutions(slug: string): Partial<Record<CodeLanguage, string>> {
  const out: Partial<Record<CodeLanguage, string>> = {};
  for (const lang of CODE_LANGUAGES) {
    const file = path.join(PROBLEMS_DIR, slug, SOLUTION_FILES[lang]);
    if (fs.existsSync(file)) out[lang] = fs.readFileSync(file, "utf8");
  }
  return out;
}

export function loadTests(slug: string): StoredTest[] {
  return JSON.parse(fs.readFileSync(path.join(PROBLEMS_DIR, slug, "tests.json"), "utf8"));
}

const PYTHON = process.env.PYTHON ?? (process.platform === "win32" ? "python" : "python3");

function generateInputs(slug: string): unknown[][] {
  const dir = path.join(PROBLEMS_DIR, slug);
  const script = "import json, runpy, sys; m = runpy.run_path('tests.py'); sys.stdout.write(json.dumps(m['generate']()))";
  const res = spawnSync(PYTHON, ["-c", script], { cwd: dir, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (res.status !== 0) throw new Error(`tests.py failed:\n${res.stderr}`);
  const inputs = JSON.parse(res.stdout);
  if (!Array.isArray(inputs) || !inputs.every(Array.isArray)) throw new Error("generate() must return a list of argument lists");
  return inputs;
}

function runLocalPython(source: string, stdin: string): string {
  const res = spawnSync(PYTHON, ["-c", source], { input: stdin, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 20_000 });
  if (res.status !== 0) throw new Error(`reference solution failed:\n${(res.stderr || res.error?.message || "").slice(-1500)}`);
  return res.stdout.trimEnd();
}

const MAX_INPUT_BYTES = 256 * 1024;
const MAX_OUTPUT_BYTES = 60 * 1024; // Codebox truncates stdout at 64 KiB

export function buildProblem(slug: string): { samples: number; hidden: number } {
  const problem = loadProblem(slug);
  const solutions = loadSolutions(slug);
  if (!solutions.PYTHON) throw new Error("solution.py is required (it produces the expected outputs)");
  const arity = problem.signature.kind === "function" ? problem.signature.params.length : 2;

  const sampleInputs = problem.examples.map((e) => e.input);
  const hiddenInputs = generateInputs(slug);
  if (hiddenInputs.length < 5) throw new Error("tests.py must generate at least 5 hidden tests");

  const { source } = buildProgram(problem.signature, "PYTHON", solutions.PYTHON);
  const tests: StoredTest[] = [];
  const seen = new Set<string>();
  [...sampleInputs.map((i) => [i, true] as const), ...hiddenInputs.map((i) => [i, false] as const)].forEach(([args, isSample], n) => {
    if (args.length !== arity) throw new Error(`test #${n + 1} has ${args.length} arguments, expected ${arity}`);
    const input = encodeInput(args);
    if (input.length > MAX_INPUT_BYTES) throw new Error(`test #${n + 1} input is ${input.length} bytes (max ${MAX_INPUT_BYTES})`);
    if (seen.has(input)) return; // duplicates add judge time without coverage
    seen.add(input);
    const output = runLocalPython(source, input);
    if (output.length > MAX_OUTPUT_BYTES) throw new Error(`test #${n + 1} output is ${output.length} bytes (max ${MAX_OUTPUT_BYTES})`);
    tests.push({ input, output, isSample });
  });

  fs.writeFileSync(path.join(PROBLEMS_DIR, slug, "tests.json"), JSON.stringify(tests, null, 1) + "\n");
  return { samples: tests.filter((t) => t.isSample).length, hidden: tests.filter((t) => !t.isSample).length };
}

async function verifyProblem(slug: string, langs: CodeLanguage[]): Promise<string[]> {
  const { runTests } = await import("../src/libs/codebox.lib");
  const problem = loadProblem(slug);
  const solutions = loadSolutions(slug);
  const tests = loadTests(slug);
  const failures: string[] = [];
  for (const lang of langs) {
    const code = solutions[lang];
    if (!code) {
      failures.push(`${lang}: missing ${SOLUTION_FILES[lang]}`);
      continue;
    }
    const { source } = buildProgram(problem.signature, lang, code);
    const results = await runTests(source, lang, tests);
    const bad = results.find((r) => !r.passed);
    if (bad) {
      const detail = (bad.compileOutput || bad.stderr || `got ${JSON.stringify((bad.stdout ?? "").slice(0, 200))}, expected ${JSON.stringify(tests[bad.index].output.slice(0, 200))}`).slice(0, 800);
      failures.push(`${lang}: test #${bad.index + 1} ${bad.status}\n${detail}`);
    }
  }
  return failures;
}

function argValue(flag: string): string[] | undefined {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1].split(",").map((s) => s.trim()).filter(Boolean) : undefined;
}

async function main() {
  const cmd = process.argv[2];
  const slugs = listProblemSlugs(argValue("--only"));
  let failed = 0;

  if (cmd === "build") {
    for (const slug of slugs) {
      try {
        const { samples, hidden } = buildProblem(slug);
        console.log(`✓ ${slug} (${samples} sample, ${hidden} hidden)`);
      } catch (err) {
        failed++;
        console.log(`✗ ${slug}: ${(err as Error).message}`);
      }
    }
  } else if (cmd === "verify") {
    const langs = (argValue("--lang") as CodeLanguage[] | undefined) ?? CODE_LANGUAGES;
    const concurrency = Number(argValue("--concurrency")?.[0] ?? 3);
    const queue = [...slugs];
    await Promise.all(
      Array.from({ length: concurrency }, async () => {
        for (let slug = queue.shift(); slug; slug = queue.shift()) {
          try {
            const failures = await verifyProblem(slug, langs);
            if (failures.length) {
              failed++;
              console.log(`✗ ${slug}\n  ${failures.join("\n  ")}`);
            } else console.log(`✓ ${slug}`);
          } catch (err) {
            failed++;
            console.log(`✗ ${slug}: ${(err as Error).message}`);
          }
        }
      })
    );
  } else {
    console.log("usage: problems.ts build|verify [--only a,b] [--lang PYTHON,JAVA] [--concurrency 3]");
    process.exit(2);
  }

  console.log(`\n${slugs.length - failed}/${slugs.length} ok`);
  process.exit(failed ? 1 : 0);
}

if (require.main === module) void main();

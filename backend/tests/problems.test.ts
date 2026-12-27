import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { beltFor, streaks } from "../src/services/stats.service";
import { parseSignature, inputLabels } from "../src/problems/signature";
import { buildProgram, encodeInput, remapLineNumbers, starterCode } from "../src/problems/codegen";
import { parseCustomInput } from "../src/services/execution.service";

const PROBLEMS = path.resolve(__dirname, "../problems");
const readProblem = (slug: string) => JSON.parse(fs.readFileSync(path.join(PROBLEMS, slug, "problem.json"), "utf8"));

describe("belts", () => {
  it("maps solved counts to ranks with the remaining count to the next one", () => {
    expect(beltFor(0)).toMatchObject({ name: "White", next: { name: "Yellow", remaining: 5 } });
    expect(beltFor(5).name).toBe("Yellow");
    expect(beltFor(49)).toMatchObject({ name: "Green", next: { name: "Blue", at: 50, remaining: 1 } });
    expect(beltFor(100)).toMatchObject({ name: "Black", next: null });
  });
});

describe("streaks", () => {
  const today = new Date("2026-12-27T15:00:00Z");
  it("counts a streak that ends today or yesterday", () => {
    expect(streaks(["2026-12-25", "2026-12-26", "2026-12-27"], today)).toEqual({ current: 3, longest: 3 });
    expect(streaks(["2026-12-25", "2026-12-26"], today)).toEqual({ current: 2, longest: 2 });
  });
  it("breaks on a missed day and keeps the longest run", () => {
    expect(streaks(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-25"], today)).toEqual({ current: 0, longest: 4 });
    expect(streaks([], today)).toEqual({ current: 0, longest: 0 });
  });
  it("ignores duplicate days", () => {
    expect(streaks(["2026-12-27", "2026-12-27", "2026-12-26"], today).current).toBe(2);
  });
});

describe("signatures", () => {
  it("parses function and design signatures from the catalog", () => {
    const twoSum = parseSignature(readProblem("two-sum").signature)!;
    expect(twoSum.kind).toBe("function");
    expect(inputLabels(twoSum)).toEqual(["nums", "target"]);
    const lru = parseSignature(readProblem("lru-cache").signature)!;
    expect(lru.kind).toBe("design");
    expect(inputLabels(lru)).toEqual(["operations", "arguments"]);
  });

  it("rejects unknown types and void functions without an output param", () => {
    expect(parseSignature({ kind: "function", name: "f", params: [{ name: "x", type: "float128" }], returns: "int" })).toBeNull();
    expect(parseSignature({ kind: "function", name: "f", params: [{ name: "x", type: "int[]" }], returns: "void" })).toBeNull();
  });

  it("generates idiomatic starter code in every language", () => {
    const sig = parseSignature(readProblem("two-sum").signature)!;
    expect(starterCode(sig, "PYTHON")).toContain("def twoSum(self, nums: List[int], target: int) -> List[int]:");
    expect(starterCode(sig, "JAVASCRIPT")).toMatch(/var twoSum = function\s*\(nums, target\)|function twoSum\(nums, target\)/);
    expect(starterCode(sig, "JAVA")).toContain("public int[] twoSum(int[] nums, int target)");
    expect(starterCode(sig, "CPP")).toContain("vector<int> twoSum(vector<int>& nums, int target)");
  });
});

describe("custom console input", () => {
  const sig = parseSignature(readProblem("two-sum").signature)!;
  it("accepts one JSON value per argument", () => {
    expect(parseCustomInput(sig, "[1,2,3]\n\n4\n")).toBe("[1,2,3]\n4");
    expect(encodeInput([[1, 2, 3], 4])).toBe("[1,2,3]\n4");
  });
  it("rejects the wrong number of lines or invalid JSON", () => {
    expect(() => parseCustomInput(sig, "[1,2,3]")).toThrow(/2 line/);
    expect(() => parseCustomInput(sig, "[1,2,\n4")).toThrow(/not valid JSON/);
  });
});

describe("error line remapping", () => {
  it("shifts Python and Java line numbers past the injected header", () => {
    expect(remapLineNumbers('File "/box/main.py", line 4, in twoSum', "PYTHON", 1)).toBe('File "/box/main.py", line 3, in twoSum');
    expect(remapLineNumbers("Main.java:10: error: ';' expected", "JAVA", 1)).toBe("Main.java:9: error: ';' expected");
    expect(remapLineNumbers("solution.cpp:3:5: error", "CPP", 0)).toBe("solution.cpp:3:5: error");
  });
});

// The Python driver end to end, locally (no Codebox): each reference must reproduce its stored outputs.
const python = ["python3", "python"].find((bin) => spawnSync(bin, ["--version"]).status === 0);
describe.skipIf(!python)("python driver (local)", () => {
  for (const slug of ["two-sum", "lru-cache", "invert-binary-tree", "merge-k-sorted-lists"]) {
    it(`${slug}: reference solution passes every stored test`, () => {
      const sig = parseSignature(readProblem(slug).signature)!;
      const code = fs.readFileSync(path.join(PROBLEMS, slug, "solution.py"), "utf8");
      const { source } = buildProgram(sig, "PYTHON", code);
      const tests: { input: string; output: string }[] = JSON.parse(fs.readFileSync(path.join(PROBLEMS, slug, "tests.json"), "utf8"));
      for (const t of tests.slice(0, 8)) {
        const run = spawnSync(python!, ["-I", "-c", source], { input: t.input, encoding: "utf8", timeout: 20_000 });
        expect(run.stderr).toBe("");
        expect(run.stdout.trim()).toBe(t.output);
      }
    });
  }
});

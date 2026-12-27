import { describe, expect, it } from "vitest";
import { aggregateUsage, toPublicResults, verdictFor } from "../src/services/execution.service";
import { normalizeOutput } from "../src/libs/codebox.lib";
import { ExecutionResult } from "../src/types/codebox.types";

const result = (over: Partial<ExecutionResult>): ExecutionResult => ({
  index: 0,
  passed: true,
  statusId: 3,
  status: "Accepted",
  stdout: "ok",
  stderr: null,
  compileOutput: null,
  timeSec: 0.01,
  memoryKb: 1000,
  ...over,
});

describe("verdicts", () => {
  it("accepts when all pass", () => {
    expect(verdictFor([result({}), result({ index: 1 })])).toBe("ACCEPTED");
  });
  it("uses the first failing test", () => {
    expect(verdictFor([result({}), result({ index: 1, passed: false, statusId: 5 })])).toBe("TIME_LIMIT_EXCEEDED");
    expect(verdictFor([result({ passed: false, statusId: 4 })])).toBe("WRONG_ANSWER");
    expect(verdictFor([result({ passed: false, statusId: 11 })])).toBe("RUNTIME_ERROR");
  });
  it("prioritises compile errors", () => {
    expect(verdictFor([result({ passed: false, statusId: 4 }), result({ index: 1, passed: false, statusId: 6 })])).toBe(
      "COMPILE_ERROR"
    );
  });
});

describe("hidden test redaction", () => {
  const tests = [
    { input: "1 2", output: "3", isSample: true },
    { input: "secret-input", output: "secret-output", isSample: false },
  ];

  it("never exposes hidden inputs, outputs or program output", () => {
    const pub = toPublicResults(
      [result({ stdout: "3" }), result({ index: 1, passed: false, statusId: 4, stdout: "secret-output-wrong", stderr: "trace" })],
      tests
    );
    expect(pub[0]).toMatchObject({ hidden: false, input: "1 2", expected: "3", stdout: "3" });
    expect(pub[1].hidden).toBe(true);
    const serialised = JSON.stringify(pub[1]);
    expect(serialised).not.toContain("secret");
    expect(serialised).not.toContain("trace");
  });
});

describe("output normalisation", () => {
  it("ignores trailing whitespace and CRLF", () => {
    expect(normalizeOutput("1 2 \r\n3\n\n")).toBe(normalizeOutput("1 2\n3"));
  });
});

describe("usage", () => {
  it("reports peak runtime in ms and memory in KB", () => {
    expect(aggregateUsage([result({ timeSec: 0.02, memoryKb: 10 }), result({ timeSec: 0.05, memoryKb: 30 })])).toEqual({
      runtimeMs: 50,
      memoryKb: 30,
    });
  });
});

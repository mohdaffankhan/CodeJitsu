import type { Signature } from "../../lib/types";

/** Labels for each input line: parameter names, or operations/arguments for design problems. */
export function inputLabels(sig: Signature | null, lineCount: number): string[] {
  if (!sig) return lineCount === 1 ? ["stdin"] : Array.from({ length: lineCount }, (_, i) => `line ${i + 1}`);
  return sig.kind === "function" ? sig.params.map((p) => p.name) : ["operations", "arguments"];
}

export const splitLines = (input: string) => input.split("\n");

/** Validates a console input line as JSON; returns an error message or null. */
export function jsonError(line: string): string | null {
  try {
    JSON.parse(line);
    return null;
  } catch {
    return "Not valid JSON";
  }
}

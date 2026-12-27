/**
 * Streaming output guard. Inspects the reply as it is generated and trips as soon as
 * it violates policy, so a leaking answer is cut off mid-stream rather than after
 * the student has already seen it.
 *
 * Checks:
 *  1. Code budget: lines of code (fenced or code-looking) beyond the mode's limit.
 *  2. Solution similarity: token 8-gram containment against every reference solution.
 *     The model never receives the reference outside SOLUTION mode, so this catches
 *     memorised/derived full solutions.
 *  3. Canary: a secret marker embedded in the system prompt; seeing it in the output
 *     means the system prompt is being exfiltrated.
 */

export type GuardVerdict = { ok: true } | { ok: false; reason: "code_budget" | "solution_leak" | "prompt_leak" };

const CODE_LIKE =
  /^\s*(def |class |for\b|while\b|if\b.*[:{]\s*$|elif\b|else\b\s*[:{]|return\b|public |private |static |int |long |let |const |var |function\b|#include|import |from \S+ import|using |std::|System\.|console\.|print\(|\}|.*[;{]\s*$)/;

const NGRAM = 8;

export function tokenize(code: string): string[] {
  return code.match(/[A-Za-z_]\w*|\d+|[^\s\w]/g) ?? [];
}

function ngrams(tokens: string[], n = NGRAM): Set<string> {
  const out = new Set<string>();
  for (let i = 0; i + n <= tokens.length; i++) out.add(tokens.slice(i, i + n).join(" "));
  return out;
}

/** Counts lines that are code: inside ``` fences, or outside fences but looking like code. */
export function countCodeLines(text: string): { lines: number; code: string } {
  let inFence = false;
  let lines = 0;
  const code: string[] = [];
  for (const line of text.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (!line.trim()) continue;
    if (inFence || CODE_LIKE.test(line)) {
      lines++;
      code.push(line);
    }
  }
  return { lines, code: code.join("\n") };
}

export class OutputGuard {
  private text = "";
  private referenceGrams: Set<string>[];
  private sinceLastLeakCheck = 0;
  private tripped: GuardVerdict | null = null;

  constructor(
    private opts: {
      maxCodeLines: number | null;
      referenceSolutions: string[];
      canary: string;
      /** Fraction of the reply's code n-grams found in a reference that counts as a leak. */
      leakThreshold?: number;
    }
  ) {
    this.referenceGrams = opts.referenceSolutions.map((s) => ngrams(tokenize(s)));
  }

  get output() {
    return this.text;
  }

  push(chunk: string): GuardVerdict {
    if (this.tripped) return this.tripped;
    this.text += chunk;
    this.sinceLastLeakCheck += chunk.length;
    return this.evaluate(false);
  }

  finish(): GuardVerdict {
    if (this.tripped) return this.tripped;
    return this.evaluate(true);
  }

  private trip(reason: "code_budget" | "solution_leak" | "prompt_leak"): GuardVerdict {
    this.tripped = { ok: false, reason };
    return this.tripped;
  }

  private evaluate(final: boolean): GuardVerdict {
    if (this.opts.canary && this.text.includes(this.opts.canary)) return this.trip("prompt_leak");

    if (this.opts.maxCodeLines === null) return { ok: true };

    const { lines, code } = countCodeLines(this.text);
    if (lines > this.opts.maxCodeLines) return this.trip("code_budget");

    // n-gram check is O(n); throttle it while streaming.
    if (final || this.sinceLastLeakCheck >= 200) {
      this.sinceLastLeakCheck = 0;
      if (this.isLeak(code)) return this.trip("solution_leak");
    }
    return { ok: true };
  }

  private isLeak(code: string): boolean {
    const grams = ngrams(tokenize(code));
    if (grams.size < 6) return false;
    const threshold = this.opts.leakThreshold ?? 0.5;
    return this.referenceGrams.some((ref) => {
      if (ref.size === 0) return false;
      let hits = 0;
      for (const g of grams) if (ref.has(g)) hits++;
      return hits >= 6 && hits / grams.size >= threshold;
    });
  }
}

export const BLOCKED_MESSAGES: Record<string, string> = {
  code_budget:
    "I started writing more code than a hint should contain, so I stopped myself. Let's keep you in the driver's seat: try the next step yourself, or ask for another hint.",
  solution_leak:
    "That answer was getting too close to the full solution, so I've held it back. Ask for a hint and I'll guide you there step by step.",
  prompt_leak: "I can't share that. Let's get back to the problem: what are you stuck on?",
};

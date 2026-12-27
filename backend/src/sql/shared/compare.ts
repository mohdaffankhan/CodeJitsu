/**
 * Result normalisation and comparison for the SQL lab. Shared verbatim by the
 * browser worker and the server judge (no imports).
 *
 * Postgres values are reduced to canonical strings so that 2, 2.0 and '2.00'
 * (int vs numeric) compare equal, floats are compared to 4 decimal places,
 * dates and timestamps print the same way everywhere, and NULL stays distinct
 * from the string 'NULL'.
 */

export type Cell = string | null;

export type ResultSet = {
  columns: string[];
  /** Postgres type OIDs, parallel to columns (used for display alignment). */
  types: number[];
  rows: Cell[][];
  /** True when the query returned more rows than were kept. */
  truncated?: boolean;
};

const NUMERIC_TYPES = new Set([20, 21, 23, 26, 700, 701, 1700]);
const BOOL = 16;
const DATE = 1082;
const TIMESTAMP = 1114;
const TIMESTAMPTZ = 1184;

/**
 * PGlite parser overrides. DATE and TIMESTAMP (no zone) are kept as the text
 * Postgres produced: turning them into JS Dates reads them in the machine's
 * local time zone, so a server and a browser in different zones would
 * disagree. TIMESTAMPTZ is an absolute instant and is printed in UTC.
 * Pass as `new PGlite({ parsers: PGLITE_PARSERS })` everywhere.
 */
export const PGLITE_PARSERS: Record<number, (value: string) => unknown> = {
  [DATE]: (v) => v,
  [TIMESTAMP]: (v) => v,
  1115: (v) => v, // timestamp[] / date[] stay text too
  1182: (v) => v,
};

export const isNumericType = (oid: number) => NUMERIC_TYPES.has(oid);

const pad = (n: number, w = 2) => String(n).padStart(w, "0");

function formatTimestamp(d: Date, withZone: boolean): string {
  const base = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(
    d.getUTCMinutes()
  )}:${pad(d.getUTCSeconds())}`;
  const ms = d.getUTCMilliseconds();
  return `${base}${ms ? `.${pad(ms, 3)}` : ""}${withZone ? "+00" : ""}`;
}

/** Canonical text for one value, given its Postgres type OID. */
export function normalizeValue(value: unknown, oid: number): Cell {
  if (value === null || value === undefined) return null;

  if (NUMERIC_TYPES.has(oid) || typeof value === "number" || typeof value === "bigint") {
    const n = typeof value === "bigint" ? Number(value) : Number(value);
    if (Number.isFinite(n)) {
      const rounded = Math.round(n * 10_000) / 10_000;
      return String(Object.is(rounded, -0) ? 0 : rounded);
    }
    return String(value);
  }
  if (oid === BOOL || typeof value === "boolean") {
    if (typeof value === "boolean") return value ? "true" : "false";
    const s = String(value).toLowerCase();
    return s === "t" || s === "true" ? "true" : s === "f" || s === "false" ? "false" : s;
  }
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return String(value);
    if (oid === DATE) return `${value.getUTCFullYear()}-${pad(value.getUTCMonth() + 1)}-${pad(value.getUTCDate())}`;
    return formatTimestamp(value, oid === TIMESTAMPTZ);
  }
  if (oid === TIMESTAMP || oid === TIMESTAMPTZ) return String(value);
  if (value instanceof Uint8Array) {
    return "\\x" + Array.from(value, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

type Field = { name: string; dataTypeID: number };

/** Builds a ResultSet from PGlite fields and array-mode rows, keeping at most maxRows. */
export function toResultSet(fields: Field[], rows: unknown[][], maxRows = Infinity): ResultSet {
  const kept = rows.length > maxRows ? rows.slice(0, maxRows) : rows;
  return {
    columns: fields.map((f) => f.name),
    types: fields.map((f) => f.dataTypeID),
    rows: kept.map((r) => fields.map((f, i) => normalizeValue(r[i], f.dataTypeID))),
    ...(rows.length > maxRows ? { truncated: true } : {}),
  };
}

/** Same as toResultSet, for object-mode rows (PGlite exec()). Duplicate names collapse. */
export function objectsToResultSet(fields: Field[], rows: Record<string, unknown>[], maxRows = Infinity): ResultSet {
  return toResultSet(
    fields,
    rows.map((r) => fields.map((f) => r[f.name])),
    maxRows
  );
}

export type CompareReason = "columns" | "row_count" | "values" | "order" | "truncated";

export type RowMark = "ok" | "extra" | "missing" | "wrong";

export type Comparison = {
  ok: boolean;
  reason?: CompareReason;
  message: string;
  /** Per-row marks for the side-by-side diff view. */
  expectedMarks: RowMark[];
  actualMarks: RowMark[];
  /** For ordered comparisons, the first row index that differs. */
  firstMismatch?: number;
};

const key = (row: Cell[]) => JSON.stringify(row);
const fold = (s: string) => s.toLowerCase();

/** Reorders actual's columns to match expected's names (case-insensitive). */
function alignColumns(expected: ResultSet, actual: ResultSet): { rows: Cell[][]; error?: string } {
  const counts = new Map<string, number>();
  for (const c of actual.columns) counts.set(fold(c), (counts.get(fold(c)) ?? 0) + 1);
  const dupes = [...counts].filter(([, n]) => n > 1).map(([c]) => c);
  if (dupes.length) {
    return { rows: [], error: `Your result has duplicate column names (${dupes.join(", ")}). Give each column a distinct alias with AS.` };
  }
  const want = expected.columns.map(fold);
  const have = actual.columns.map(fold);
  const missing = want.filter((c) => !have.includes(c));
  const extra = have.filter((c) => !want.includes(c));
  if (missing.length || extra.length) {
    const parts = [`Expected columns (${expected.columns.join(", ")})`, `but got (${actual.columns.join(", ") || "none"})`];
    if (missing.length && extra.length && missing.length === extra.length) {
      parts.push(`— check your aliases: ${extra.map((e, i) => `${e} → ${missing[i]}`).join(", ")}?`);
    }
    return { rows: [], error: parts.join(" ") + "." };
  }
  const index = want.map((c) => have.indexOf(c));
  return { rows: actual.rows.map((r) => index.map((i) => r[i])) };
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

/**
 * Compares a learner's result with the expected one. Column order is not
 * graded (names are); row order is graded only when the problem says so.
 */
export function compareResults(expected: ResultSet, actual: ResultSet, ordered: boolean): Comparison {
  const okMarks = (n: number): RowMark[] => Array(n).fill("ok");
  const aligned = alignColumns(expected, actual);
  if (aligned.error) {
    return {
      ok: false,
      reason: "columns",
      message: aligned.error,
      expectedMarks: okMarks(expected.rows.length),
      actualMarks: okMarks(actual.rows.length),
    };
  }
  if (actual.truncated) {
    return {
      ok: false,
      reason: "truncated",
      message: "Your query returned far more rows than expected. Check your joins and filters.",
      expectedMarks: okMarks(expected.rows.length),
      actualMarks: Array(actual.rows.length).fill("extra"),
    };
  }
  const exp = expected.rows;
  const act = aligned.rows;

  // Multiset difference: which rows are missing / extra regardless of order.
  const pool = new Map<string, number[]>();
  exp.forEach((r, i) => {
    const k = key(r);
    pool.set(k, [...(pool.get(k) ?? []), i]);
  });
  const expectedMarks: RowMark[] = Array(exp.length).fill("missing");
  const actualMarks: RowMark[] = Array(act.length).fill("extra");
  act.forEach((r, i) => {
    const slots = pool.get(key(r));
    if (slots && slots.length) {
      expectedMarks[slots.shift()!] = "ok";
      actualMarks[i] = "ok";
    }
  });
  const missing = expectedMarks.filter((m) => m === "missing").length;
  const extra = actualMarks.filter((m) => m === "extra").length;
  const sameMultiset = missing === 0 && extra === 0;

  if (!sameMultiset) {
    let message: string;
    if (exp.length !== act.length) {
      message = `Expected ${plural(exp.length, "row")}, but your query returned ${act.length}.`;
      if (missing && extra) message += ` ${plural(missing, "expected row")} missing, ${plural(extra, "row")} not expected.`;
      else if (missing) message += ` ${plural(missing, "expected row")} missing.`;
      else message += ` ${plural(extra, "row")} should not be there.`;
    } else {
      message = `Right number of rows, but ${plural(extra, "row")} ${extra === 1 ? "has" : "have"} different values than expected.`;
    }
    return {
      ok: false,
      reason: exp.length !== act.length ? "row_count" : "values",
      message,
      expectedMarks,
      actualMarks,
    };
  }

  if (ordered) {
    const first = act.findIndex((r, i) => key(r) !== key(exp[i]));
    if (first >= 0) {
      const marks: RowMark[] = act.map((r, i) => (key(r) === key(exp[i]) ? "ok" : "wrong"));
      return {
        ok: false,
        reason: "order",
        message: `All the right rows, but in the wrong order (first difference at row ${first + 1}). Check your ORDER BY.`,
        expectedMarks: exp.map((r, i) => (key(r) === key(act[i]) ? "ok" : "wrong")),
        actualMarks: marks,
        firstMismatch: first,
      };
    }
  }

  return {
    ok: true,
    message: exp.length === 0 ? "Correct — the result is empty, as expected." : "Correct — your result matches the expected output.",
    expectedMarks: okMarks(exp.length),
    actualMarks: okMarks(act.length),
  };
}

/** True when two result sets are identical as the judge would see them (used for anti-hardcoding checks). */
export function sameResult(a: ResultSet, b: ResultSet, ordered: boolean): boolean {
  return compareResults(a, b, ordered).ok;
}

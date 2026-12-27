/**
 * Helpers for deterministic dataset generators. Every generator takes a seed
 * and must return the same SQL for the same seed on every machine: use rng(),
 * never Math.random() or the current date.
 */

export type Rng = {
  /** Float in [0, 1). */
  next(): number;
  int(min: number, max: number): number;
  pick<T>(items: readonly T[]): T;
  chance(p: number): boolean;
  shuffle<T>(items: readonly T[]): T[];
  sample<T>(items: readonly T[], n: number): T[];
};

/** mulberry32: tiny, fast and identical everywhere. */
export function rng(seed: number): Rng {
  let a = (seed * 2654435761 + 0x9e3779b9) >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r: Rng = {
    next,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    pick: (items) => items[Math.floor(next() * items.length)],
    chance: (p) => next() < p,
    shuffle: (items) => {
      const out = [...items];
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    sample: (items, n) => r.shuffle(items).slice(0, n),
  };
  return r;
}

export type SqlLiteral = string | number | boolean | null | undefined | SqlDate | SqlRaw;

/** A DATE value: new SqlDate("2024-03-01"). */
export class SqlDate {
  constructor(readonly iso: string) {}
}
/** Raw SQL inserted verbatim (e.g. an expression). Use sparingly. */
export class SqlRaw {
  constructor(readonly sql: string) {}
}

export const date = (iso: string) => new SqlDate(iso);

/** ISO date `days` after `startIso`. */
export function addDays(startIso: string, days: number): string {
  const d = new Date(`${startIso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function literal(v: SqlLiteral): string {
  if (v === null || v === undefined) return "NULL";
  if (v instanceof SqlDate) return `DATE '${v.iso}'`;
  if (v instanceof SqlRaw) return v.sql;
  if (typeof v === "number") {
    if (!Number.isFinite(v)) throw new Error(`Non-finite number in dataset: ${v}`);
    return String(v);
  }
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  return `'${v.replace(/'/g, "''")}'`;
}

/** One multi-row INSERT (empty string for no rows). */
export function insert(table: string, columns: string[], rows: SqlLiteral[][]): string {
  if (!rows.length) return "";
  for (const r of rows) {
    if (r.length !== columns.length) throw new Error(`${table}: row has ${r.length} values for ${columns.length} columns`);
  }
  const values = rows.map((r) => `  (${r.map(literal).join(", ")})`).join(",\n");
  return `INSERT INTO ${table} (${columns.join(", ")}) VALUES\n${values};\n`;
}

/**
 * Makes serial sequences continue after explicitly inserted ids, so learner
 * INSERTs without an id get the next free one.
 */
export function syncSequence(table: string, column = "id"): string {
  return `SELECT setval(pg_get_serial_sequence('${table}', '${column}'), COALESCE((SELECT MAX(${column}) FROM ${table}), 0) + 1, false);\n`;
}

export const round2 = (n: number) => Math.round(n * 100) / 100;

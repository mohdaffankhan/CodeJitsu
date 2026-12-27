/** Minimal RFC 4180 CSV parsing and column type inference for the playground's "Import CSV". */

export function parseCsv(text: string, delimiter = ","): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
      continue;
    }
    if (c === '"' && field === "") quoted = true;
    else if (c === delimiter) {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((f) => f !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f !== "")) rows.push(row);
  return rows;
}

export const detectDelimiter = (firstLine: string) =>
  [",", ";", "\t", "|"].map((d) => [d, firstLine.split(d).length] as const).sort((a, b) => b[1] - a[1])[0][0];

/** snake_case identifier that is safe without quoting. */
export function toIdentifier(raw: string, fallback: string): string {
  const id = raw
    .trim()
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, "")
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (!id) return fallback;
  return /^[0-9]/.test(id) ? `_${id}` : id.slice(0, 50);
}

const INT = /^-?\d{1,15}$/;
const NUM = /^-?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TS = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}(:?\d{2})?)?$/;
const BOOL = /^(true|false|t|f|yes|no)$/i;

/** The narrowest Postgres type that fits every non-empty value of a column. */
export function inferType(values: string[]): string {
  const present = values.filter((v) => v !== "");
  if (!present.length) return "text";
  if (present.every((v) => INT.test(v))) return "bigint";
  if (present.every((v) => NUM.test(v))) return "numeric";
  if (present.every((v) => DATE.test(v))) return "date";
  if (present.every((v) => TS.test(v))) return "timestamp";
  if (present.every((v) => BOOL.test(v))) return "boolean";
  return "text";
}

export type CsvTable = { name: string; columns: { name: string; type: string }[]; rows: (string | null)[][] };

export function csvToTable(fileName: string, text: string): CsvTable {
  const firstLine = text.slice(0, text.indexOf("\n") >= 0 ? text.indexOf("\n") : undefined);
  const all = parseCsv(text, detectDelimiter(firstLine));
  if (all.length < 1) throw new Error("The file is empty.");
  const [header, ...body] = all;
  const seen = new Map<string, number>();
  const names = header.map((h, i) => {
    let n = toIdentifier(h, `column_${i + 1}`);
    const count = seen.get(n) ?? 0;
    seen.set(n, count + 1);
    if (count) n = `${n}_${count + 1}`;
    return n;
  });
  const width = names.length;
  const rows = body.map((r) => Array.from({ length: width }, (_, i) => (r[i] ?? "").trim()));
  const columns = names.map((name, i) => ({ name, type: inferType(rows.map((r) => r[i])) }));
  return {
    name: toIdentifier(fileName, "imported"),
    columns,
    rows: rows.map((r) => r.map((v) => (v === "" ? null : v))),
  };
}

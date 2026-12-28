/**
 * Schema-aware SQL autocomplete for Monaco: tables, columns (also after
 * "alias."), keywords and common functions. Registered once; the SQL pages
 * publish the current schema through setCompletionSchema().
 */
import type { Monaco } from "@monaco-editor/react";
import type { TableInfo } from "@sql-shared/runner";

let schema: TableInfo[] = [];
let registered = false;

export function setCompletionSchema(tables: TableInfo[]) {
  schema = tables;
}

const KEYWORDS = [
  "SELECT", "FROM", "WHERE", "GROUP BY", "HAVING", "ORDER BY", "LIMIT", "OFFSET", "DISTINCT", "DISTINCT ON", "AS",
  "JOIN", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL OUTER JOIN", "CROSS JOIN", "ON", "USING", "AND", "OR", "NOT",
  "IN", "EXISTS", "BETWEEN", "LIKE", "ILIKE", "IS NULL", "IS NOT NULL", "CASE", "WHEN", "THEN", "ELSE", "END", "UNION",
  "UNION ALL", "INTERSECT", "EXCEPT", "WITH", "WITH RECURSIVE", "OVER", "PARTITION BY", "ROWS BETWEEN", "ASC", "DESC",
  "NULLS FIRST", "NULLS LAST", "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM", "RETURNING", "ON CONFLICT",
  "DO NOTHING", "DO UPDATE SET", "CREATE TABLE", "ALTER TABLE", "ADD COLUMN", "DROP TABLE", "PRIMARY KEY", "REFERENCES",
  "FILTER", "LATERAL", "TRUE", "FALSE", "NULL",
];

const FUNCTIONS: [string, string][] = [
  ["COUNT", "COUNT(${1:*})"], ["SUM", "SUM(${1})"], ["AVG", "AVG(${1})"], ["MIN", "MIN(${1})"], ["MAX", "MAX(${1})"],
  ["ROUND", "ROUND(${1}, ${2:2})"], ["COALESCE", "COALESCE(${1}, ${2})"], ["NULLIF", "NULLIF(${1}, ${2})"],
  ["CAST", "CAST(${1} AS ${2:numeric})"], ["ROW_NUMBER", "ROW_NUMBER() OVER (${1:ORDER BY })"],
  ["RANK", "RANK() OVER (${1:ORDER BY })"], ["DENSE_RANK", "DENSE_RANK() OVER (${1:ORDER BY })"],
  ["LAG", "LAG(${1}) OVER (${2:ORDER BY })"], ["LEAD", "LEAD(${1}) OVER (${2:ORDER BY })"],
  ["NTILE", "NTILE(${1:4}) OVER (${2:ORDER BY })"], ["STRING_AGG", "STRING_AGG(${1}, ${2:', '})"],
  ["ARRAY_AGG", "ARRAY_AGG(${1})"], ["DATE_TRUNC", "DATE_TRUNC('${1:month}', ${2})"],
  ["EXTRACT", "EXTRACT(${1:YEAR} FROM ${2})"], ["TO_CHAR", "TO_CHAR(${1}, '${2:YYYY-MM}')"],
  ["UPPER", "UPPER(${1})"], ["LOWER", "LOWER(${1})"], ["LENGTH", "LENGTH(${1})"], ["TRIM", "TRIM(${1})"],
  ["INITCAP", "INITCAP(${1})"], ["CONCAT", "CONCAT(${1}, ${2})"], ["SUBSTRING", "SUBSTRING(${1} FROM ${2:1} FOR ${3:3})"],
  ["ABS", "ABS(${1})"], ["GREATEST", "GREATEST(${1}, ${2})"], ["LEAST", "LEAST(${1}, ${2})"],
  ["GENERATE_SERIES", "GENERATE_SERIES(${1:1}, ${2:10})"], ["PERCENTILE_CONT", "PERCENTILE_CONT(${1:0.5}) WITHIN GROUP (ORDER BY ${2})"],
];

/** alias -> table, from "FROM/JOIN table [AS] alias" in the current text. */
function aliases(text: string): Map<string, string> {
  const map = new Map<string, string>();
  const names = new Set(schema.map((t) => t.name.toLowerCase()));
  const re = /\b(?:from|join)\s+([a-z_][a-z0-9_]*)(?:\s+(?:as\s+)?([a-z_][a-z0-9_]*))?/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const table = m[1].toLowerCase();
    if (!names.has(table)) continue;
    map.set(table, table);
    const alias = m[2]?.toLowerCase();
    if (alias && !/^(where|join|on|left|right|inner|full|cross|group|order|limit|using|natural|lateral)$/.test(alias)) map.set(alias, table);
  }
  return map;
}

export function registerSqlCompletions(monaco: Monaco) {
  if (registered) return;
  registered = true;
  monaco.languages.registerCompletionItemProvider("sql", {
    triggerCharacters: ["."],
    provideCompletionItems(model, position) {
      const word = model.getWordUntilPosition(position);
      const range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: word.startColumn, endColumn: word.endColumn };
      const line = model.getLineContent(position.lineNumber).slice(0, word.startColumn - 1);
      const K = monaco.languages.CompletionItemKind;

      const dotted = /([a-z_][a-z0-9_]*)\.$/i.exec(line);
      if (dotted) {
        const table = aliases(model.getValue()).get(dotted[1].toLowerCase()) ?? dotted[1].toLowerCase();
        const t = schema.find((s) => s.name.toLowerCase() === table);
        return {
          suggestions: (t?.columns ?? []).map((c) => ({
            label: c.name,
            kind: K.Field,
            detail: `${c.type}${c.primaryKey ? " · PK" : ""}${c.references ? ` → ${c.references.table}` : ""}`,
            documentation: c.comment ?? undefined,
            insertText: c.name,
            range,
          })),
        };
      }

      const suggestions = [
        ...schema.map((t) => ({
          label: t.name,
          kind: K.Struct,
          detail: `table · ${t.rowCount} rows`,
          documentation: t.comment ?? undefined,
          insertText: t.name,
          range,
          sortText: "0" + t.name,
        })),
        ...schema.flatMap((t) =>
          t.columns.map((c) => ({
            label: { label: c.name, description: t.name },
            kind: K.Field,
            detail: `${t.name}.${c.name} · ${c.type}`,
            documentation: c.comment ?? undefined,
            insertText: c.name,
            range,
            sortText: "1" + c.name,
          }))
        ),
        ...KEYWORDS.map((k) => ({ label: k, kind: K.Keyword, insertText: k, range, sortText: "2" + k })),
        ...FUNCTIONS.map(([label, snippet]) => ({
          label,
          kind: K.Function,
          insertText: snippet,
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range,
          sortText: "3" + label,
        })),
      ];
      return { suggestions };
    },
  });
}

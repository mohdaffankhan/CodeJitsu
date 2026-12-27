import { isNumericType, type ResultSet, type RowMark } from "@sql-shared/compare";
import { cn } from "../../lib/cn";

const DISPLAY_LIMIT = 500;

const TYPE_LABEL: Record<number, string> = {
  16: "bool", 20: "int8", 21: "int2", 23: "int4", 25: "text", 700: "float4", 701: "float8", 1043: "varchar", 1082: "date",
  1114: "timestamp", 1184: "timestamptz", 1700: "numeric", 1186: "interval", 114: "json", 3802: "jsonb", 1042: "char",
};

const MARK_ROW: Record<RowMark, string> = {
  ok: "",
  extra: "bg-hard/10",
  wrong: "bg-hard/10",
  missing: "bg-medium/10",
};
const MARK_GUTTER: Record<RowMark, string> = {
  ok: "text-ink-500",
  extra: "text-hard",
  wrong: "text-hard",
  missing: "text-medium",
};
const MARK_SYMBOL: Record<RowMark, string> = { ok: "", extra: "+", wrong: "≠", missing: "−" };

/** A read-only table for query results: sticky header, NULL styling, numeric alignment, optional diff marks. */
export function ResultGrid({
  result,
  marks,
  className,
  empty = "The query returned no rows.",
  maxHeight,
}: {
  result: ResultSet;
  marks?: RowMark[];
  className?: string;
  empty?: string;
  maxHeight?: string;
}) {
  const rows = result.rows.slice(0, DISPLAY_LIMIT);
  if (!result.columns.length) return <p className="px-1 py-3 text-sm text-ink-400">The statement returned no columns.</p>;

  return (
    <div className={cn("overflow-auto rounded-lg border border-ink-700/70 bg-ink-900/40", className)} style={maxHeight ? { maxHeight } : undefined}>
      <table className="w-max min-w-full border-collapse font-mono text-[12.5px]">
        <thead className="sticky top-0 z-10 bg-ink-800">
          <tr>
            <th className="w-10 border-b border-ink-700 px-2 py-1.5 text-right text-[11px] font-normal text-ink-500">#</th>
            {result.columns.map((c, i) => (
              <th key={`${c}-${i}`} className="border-b border-l border-ink-700 px-3 py-1.5 text-left font-sans">
                <span className="text-[12.5px] font-semibold text-ink-100">{c}</span>
                <span className="ml-1.5 text-[10.5px] font-normal text-ink-500">{TYPE_LABEL[result.types[i]] ?? ""}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => {
            const mark = marks?.[r] ?? "ok";
            return (
              <tr key={r} className={cn("border-b border-ink-800 last:border-0 hover:bg-ink-800/60", MARK_ROW[mark])}>
                <td className={cn("px-2 py-1 text-right text-[11px] tabular-nums", MARK_GUTTER[mark])}>
                  {MARK_SYMBOL[mark] || r + 1}
                </td>
                {row.map((cell, i) => (
                  <td
                    key={i}
                    className={cn(
                      "max-w-[28rem] truncate border-l border-ink-800 px-3 py-1",
                      isNumericType(result.types[i]) && "text-right tabular-nums",
                      cell === null ? "text-ink-500 italic" : "text-ink-200"
                    )}
                    title={cell ?? "NULL"}
                  >
                    {cell === null ? "NULL" : cell}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      {rows.length === 0 && <p className="px-3 py-4 text-center text-sm text-ink-400">{empty}</p>}
      {(result.rows.length > DISPLAY_LIMIT || result.truncated) && (
        <p className="border-t border-ink-700 px-3 py-1.5 text-xs text-ink-400">
          Showing {rows.length} of {result.truncated ? `${result.rows.length}+` : result.rows.length} rows.
        </p>
      )}
    </div>
  );
}

export const rowCount = (n: number) => `${n} row${n === 1 ? "" : "s"}`;

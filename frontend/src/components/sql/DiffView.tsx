import { compareResults, type ResultSet } from "@sql-shared/compare";
import { ResultGrid, rowCount } from "./ResultGrid";

/** Expected vs actual, side by side, with missing / extra / out-of-order rows marked. */
export function DiffView({ expected, actual, ordered }: { expected: ResultSet; actual: ResultSet | null; ordered: boolean }) {
  const got = actual ?? { columns: [], types: [], rows: [] };
  const cmp = compareResults(expected, got, ordered);
  const columnsDiffer = cmp.reason === "columns";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-400">
        <Legend className="bg-medium/30" label="missing from your result" />
        <Legend className="bg-hard/30" label={ordered ? "unexpected or out of order" : "not expected"} />
        <span>{ordered ? "Row order is graded." : "Row order is not graded."} Column order is not graded.</span>
      </div>
      <div className="grid gap-3 xl:grid-cols-2">
        <div className="min-w-0">
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-ink-300 uppercase">Expected · {rowCount(expected.rows.length)}</p>
          <ResultGrid result={expected} marks={columnsDiffer ? undefined : cmp.expectedMarks} maxHeight="22rem" />
        </div>
        <div className="min-w-0">
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-ink-300 uppercase">Your result · {rowCount(got.rows.length)}</p>
          <ResultGrid result={got} marks={columnsDiffer ? undefined : cmp.actualMarks} maxHeight="22rem" empty="Your query returned no rows." />
        </div>
      </div>
    </div>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-sm ${className}`} />
      {label}
    </span>
  );
}

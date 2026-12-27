import { useState } from "react";
import { ChevronDown, ChevronRight, Eye, KeyRound, Link2, Table2 } from "lucide-react";
import type { TableInfo } from "@sql-shared/runner";
import { cn } from "../../lib/cn";

/** Tables of a dataset with their columns, keys and the docs from COMMENT ON. */
export function SchemaBrowser({
  tables,
  onPreview,
  defaultOpen = true,
}: {
  tables: TableInfo[];
  onPreview?: (table: string) => void;
  defaultOpen?: boolean;
}) {
  const [closed, setClosed] = useState<Set<string>>(() => (defaultOpen ? new Set() : new Set(tables.map((t) => t.name))));
  const toggle = (name: string) =>
    setClosed((s) => {
      const next = new Set(s);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  if (!tables.length) return <p className="text-sm text-ink-400">No tables yet.</p>;

  return (
    <div className="space-y-2.5">
      {tables.map((t) => {
        const open = !closed.has(t.name);
        return (
          <div key={t.name} className="overflow-hidden rounded-xl border border-ink-700/70 bg-ink-900/40">
            <div className="flex items-center gap-2 px-3 py-2">
              <button onClick={() => toggle(t.name)} className="flex min-w-0 flex-1 items-center gap-2 text-left" aria-expanded={open}>
                {open ? <ChevronDown className="h-3.5 w-3.5 text-ink-500" /> : <ChevronRight className="h-3.5 w-3.5 text-ink-500" />}
                <Table2 className="h-4 w-4 shrink-0 text-ember-400" />
                <span className="font-mono text-[13px] font-semibold text-ink-100">{t.name}</span>
                <span className="text-xs text-ink-500">{t.rowCount} rows</span>
              </button>
              {onPreview && (
                <button className="btn btn-ghost btn-sm h-7 px-2 text-xs" onClick={() => onPreview(t.name)} title={`Preview ${t.name}`}>
                  <Eye className="h-3.5 w-3.5" /> Preview
                </button>
              )}
            </div>
            {t.comment && open && <p className="-mt-1 px-3 pb-2 pl-[42px] text-xs text-ink-400">{t.comment}</p>}
            {open && (
              <table className="w-full border-t border-ink-700/70 text-[12.5px]">
                <tbody>
                  {t.columns.map((c) => (
                    <tr key={c.name} className="border-b border-ink-800 last:border-0">
                      <td className="w-0 py-1.5 pr-2 pl-3 align-top">
                        {c.primaryKey ? (
                          <KeyRound className="h-3.5 w-3.5 text-medium" aria-label="primary key" />
                        ) : c.references ? (
                          <Link2 className="h-3.5 w-3.5 text-info" aria-label="foreign key" />
                        ) : (
                          <span className="block h-3.5 w-3.5" />
                        )}
                      </td>
                      <td className="py-1.5 pr-3 align-top font-mono whitespace-nowrap text-ink-100">{c.name}</td>
                      <td className="py-1.5 pr-3 align-top font-mono text-[11.5px] whitespace-nowrap text-ink-400">
                        {c.type}
                        {!c.nullable && !c.primaryKey && <span className="ml-1 text-ink-500">not null</span>}
                      </td>
                      <td className={cn("py-1.5 pr-3 align-top text-xs text-ink-400")}>
                        {c.references && (
                          <span className="mr-1.5 font-mono text-info">
                            → {c.references.table}.{c.references.column}
                          </span>
                        )}
                        {c.comment}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        );
      })}
    </div>
  );
}

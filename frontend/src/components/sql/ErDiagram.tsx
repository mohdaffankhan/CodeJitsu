import { useMemo, useState } from "react";
import type { TableInfo } from "@sql-shared/runner";

const BOX_W = 214;
const HEAD_H = 30;
const ROW_H = 21;
const COL_GAP = 92;
const ROW_GAP = 26;
const PAD = 20;

type Box = { table: TableInfo; x: number; y: number; h: number };

/**
 * Entity-relationship diagram drawn from the live schema. Tables are laid out
 * in columns by foreign-key depth (referenced tables on the left), and each
 * foreign key is a curve from its column to the referenced column.
 */
export function ErDiagram({ tables }: { tables: TableInfo[] }) {
  const [hover, setHover] = useState<string | null>(null);

  const { boxes, width, height } = useMemo(() => {
    const byName = new Map(tables.map((t) => [t.name, t]));
    const level = new Map<string, number>();
    const visit = (name: string, stack: Set<string>): number => {
      if (level.has(name)) return level.get(name)!;
      if (stack.has(name)) return 0;
      stack.add(name);
      const refs = byName
        .get(name)!
        .columns.map((c) => c.references?.table)
        .filter((r): r is string => Boolean(r && r !== name && byName.has(r)));
      const l = refs.length ? 1 + Math.max(...refs.map((r) => visit(r, stack))) : 0;
      stack.delete(name);
      level.set(name, l);
      return l;
    };
    tables.forEach((t) => visit(t.name, new Set()));

    const columns: TableInfo[][] = [];
    for (const t of tables) (columns[level.get(t.name)!] ??= []).push(t);
    const boxes = new Map<string, Box>();
    let height = 0;
    columns.forEach((col, ci) => {
      let y = PAD;
      for (const t of col) {
        const h = HEAD_H + t.columns.length * ROW_H + 6;
        boxes.set(t.name, { table: t, x: PAD + ci * (BOX_W + COL_GAP), y, h });
        y += h + ROW_GAP;
      }
      height = Math.max(height, y);
    });
    return { boxes, width: PAD * 2 + columns.length * BOX_W + Math.max(0, columns.length - 1) * COL_GAP, height: height + PAD - ROW_GAP };
  }, [tables]);

  const colY = (b: Box, column: string) => {
    const i = b.table.columns.findIndex((c) => c.name === column);
    return b.y + HEAD_H + Math.max(0, i) * ROW_H + ROW_H / 2 + 3;
  };

  const edges: { key: string; d: string; from: string; to: string }[] = [];
  for (const b of boxes.values()) {
    for (const c of b.table.columns) {
      if (!c.references) continue;
      const target = boxes.get(c.references.table);
      if (!target) continue;
      const y1 = colY(b, c.name);
      const y2 = colY(target, c.references.column);
      let d: string;
      if (target === b) {
        const x = b.x + BOX_W;
        d = `M ${x} ${y1} C ${x + 40} ${y1}, ${x + 40} ${y2}, ${x} ${y2}`;
      } else if (target.x < b.x) {
        const x1 = b.x;
        const x2 = target.x + BOX_W;
        const mid = (x1 + x2) / 2;
        d = `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
      } else {
        const x1 = b.x + BOX_W;
        const x2 = target.x;
        const mid = (x1 + x2) / 2;
        d = `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
      }
      edges.push({ key: `${b.table.name}.${c.name}`, d, from: b.table.name, to: target.table.name });
    }
  }

  return (
    <div className="overflow-auto rounded-xl border border-ink-700/70 bg-ink-900/40 bg-grid">
      <svg width={width} height={height} className="block" role="img" aria-label="Entity-relationship diagram">
        <defs>
          <marker id="er-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L8,4 L0,8 z" fill="currentColor" />
          </marker>
        </defs>
        {edges.map((e) => {
          const lit = hover === e.from || hover === e.to;
          return (
            <path
              key={e.key}
              d={e.d}
              fill="none"
              strokeWidth={lit ? 2 : 1.4}
              className={lit ? "text-ember-400" : "text-ink-500"}
              stroke="currentColor"
              markerEnd="url(#er-arrow)"
              opacity={hover && !lit ? 0.25 : 1}
            />
          );
        })}
        {[...boxes.values()].map((b) => (
          <g key={b.table.name} onMouseEnter={() => setHover(b.table.name)} onMouseLeave={() => setHover(null)}>
            <rect x={b.x} y={b.y} width={BOX_W} height={b.h} rx={10} className="fill-ink-850" stroke={hover === b.table.name ? "var(--color-ember-500)" : "var(--color-ink-600)"} />
            <path d={`M ${b.x} ${b.y + HEAD_H} H ${b.x + BOX_W}`} stroke="var(--color-ink-700)" />
            <text x={b.x + 12} y={b.y + 19.5} className="fill-ink-100 font-mono text-[12.5px] font-semibold">
              {b.table.name}
            </text>
            <text x={b.x + BOX_W - 10} y={b.y + 19.5} textAnchor="end" className="fill-ink-500 text-[10.5px]">
              {b.table.rowCount} rows
            </text>
            {b.table.columns.map((c, i) => {
              const y = b.y + HEAD_H + i * ROW_H + 15;
              return (
                <g key={c.name}>
                  <text x={b.x + 12} y={y} className={`font-mono text-[11.5px] ${c.primaryKey ? "fill-medium" : c.references ? "fill-info" : "fill-ink-200"}`}>
                    {c.primaryKey ? "🔑 " : ""}
                    {c.name}
                  </text>
                  <text x={b.x + BOX_W - 10} y={y} textAnchor="end" className="fill-ink-500 font-mono text-[10.5px]">
                    {c.type.replace("character varying", "varchar").replace("timestamp without time zone", "timestamp").slice(0, 16)}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
      </svg>
    </div>
  );
}

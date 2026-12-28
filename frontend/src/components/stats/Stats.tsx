import { useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "../../lib/cn";
import { pct, titleCase } from "../../lib/format";
import type { Belt, UserStats } from "../../lib/types";
import { BELT_COLORS, BeltGlyph, DifficultyRing, ProgressBar } from "../ui";

export function StatTile({ label, value, hint, icon, className }: { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <div className={cn("card p-4", className)}>
      <div className="flex items-center justify-between text-ink-400">
        <span className="eyebrow">{label}</span>
        {icon}
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight tabular-nums">{value}</div>
      {hint && <div className="mt-1 text-xs text-ink-400">{hint}</div>}
    </div>
  );
}

export function BeltCard({ belt, className }: { belt: Belt; className?: string }) {
  const color = BELT_COLORS[belt.name].fill;
  return (
    <div className={cn("card relative overflow-hidden p-5", className)}>
      <div className="absolute -top-16 -right-16 h-48 w-48 rounded-full opacity-20 blur-3xl" style={{ background: color }} />
      <p className="eyebrow">Current rank</p>
      <div className="mt-3 flex items-center gap-4">
        <BeltGlyph name={belt.name} className="h-10" />
        <div>
          <p className="text-xl font-semibold">{belt.name} belt</p>
          <p className="text-sm text-ink-400">{belt.solved} problems solved</p>
        </div>
      </div>
      {belt.next ? (
        <div className="mt-5">
          <div className="mb-2 flex justify-between text-xs text-ink-400">
            <span>Next: {belt.next.name} belt</span>
            <span className="tabular-nums">{belt.next.remaining} to go</span>
          </div>
          <ProgressBar value={belt.solved} max={belt.next.at} />
        </div>
      ) : (
        <p className="mt-5 text-sm text-ember-300">You've reached the highest rank. Sensei approves.</p>
      )}
    </div>
  );
}

export function SolvedRing({ stats }: { stats: UserStats }) {
  const rows = [
    { d: "EASY" as const, label: "Easy", cls: "text-easy", bar: "bg-easy" },
    { d: "MEDIUM" as const, label: "Medium", cls: "text-medium", bar: "bg-medium" },
    { d: "HARD" as const, label: "Hard", cls: "text-hard", bar: "bg-hard" },
  ];
  return (
    <div className="card flex flex-col gap-6 p-5 sm:flex-row sm:items-center">
      <DifficultyRing solved={stats.solved.byDifficulty} total={stats.problems.byDifficulty}>
        <div className="text-center">
          <p className="text-2xl font-semibold tabular-nums">{stats.solved.total}</p>
          <p className="text-xs text-ink-400">of {stats.problems.total}</p>
        </div>
      </DifficultyRing>
      <div className="flex-1 space-y-3.5">
        {rows.map((r) => (
          <div key={r.d}>
            <div className="mb-1.5 flex justify-between text-sm">
              <span className={r.cls}>{r.label}</span>
              <span className="tabular-nums text-ink-300">
                {stats.solved.byDifficulty[r.d]}<span className="text-ink-500"> / {stats.problems.byDifficulty[r.d]}</span>
              </span>
            </div>
            <ProgressBar value={stats.solved.byDifficulty[r.d]} max={stats.problems.byDifficulty[r.d]} barClassName={r.bar} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** GitHub-style activity grid for the last `weeks` weeks (UTC days). */
export function Heatmap({ data, weeks = 26 }: { data: { date: string; count: number }[]; weeks?: number }) {
  const { cells, months, total } = useMemo(() => {
    const counts = new Map(data.map((d) => [d.date, d.count]));
    const now = new Date();
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    // Start on the Sunday `weeks - 1` weeks before this week's Sunday.
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - (weeks - 1) * 7 - end.getUTCDay());
    const cells: { date: string; count: number; future: boolean }[] = [];
    const months: { col: number; label: string }[] = [];
    let total = 0;
    for (const d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
      const key = d.toISOString().slice(0, 10);
      const count = counts.get(key) ?? 0;
      total += count;
      const i = cells.length;
      cells.push({ date: key, count, future: false });
      // Label a column when its first day starts a new month.
      if (i % 7 === 0 && d.getUTCDate() <= 7) {
        months.push({ col: i / 7, label: d.toLocaleString(undefined, { month: "short", timeZone: "UTC" }) });
      }
    }
    return { cells, months, total };
  }, [data, weeks]);

  const level = (c: number) => (c === 0 ? 0 : c < 2 ? 1 : c < 4 ? 2 : c < 7 ? 3 : 4);
  const shades = ["bg-ink-750", "bg-ember-700/60", "bg-ember-600/75", "bg-ember-500/90", "bg-ember-400"];
  const cols = Math.ceil(cells.length / 7);

  return (
    <div>
      <div className="overflow-x-auto pb-1">
        <div className="grid min-w-[560px] gap-[3px]" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="h-4 overflow-visible text-[10px] whitespace-nowrap text-ink-500">
              {months.find((m) => m.col === c && c < cols - 1)?.label ?? ""}
            </div>
          ))}
          {Array.from({ length: 7 }).map((_, row) =>
            Array.from({ length: cols }).map((_, c) => {
              const cell = cells[c * 7 + row];
              if (!cell || cell.future) return <span key={`${row}-${c}`} className="aspect-square w-full" style={{ gridRow: row + 2, gridColumn: c + 1 }} />;
              return (
                <span
                  key={cell.date}
                  title={`${cell.count} submission${cell.count === 1 ? "" : "s"} on ${cell.date}`}
                  className={cn("aspect-square w-full max-w-5 rounded-[3px]", shades[level(cell.count)])}
                  style={{ gridRow: row + 2, gridColumn: c + 1 }}
                />
              );
            })
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-ink-400">
        <span>{total} submissions in the last {weeks === 52 ? "year" : `${weeks} weeks`}</span>
        <span className="flex items-center gap-1">
          Less {shades.map((s) => <span key={s} className={cn("h-[10px] w-[10px] rounded-[3px]", s)} />)} More
        </span>
      </div>
    </div>
  );
}

export function TopicBars({ topics, limit = 8 }: { topics: UserStats["topics"]; limit?: number }) {
  return (
    <ul className="space-y-3">
      {topics.slice(0, limit).map((t) => (
        <li key={t.tag}>
          <Link to={`/problems?tag=${t.tag}`} className="group block">
            <div className="mb-1.5 flex justify-between text-sm">
              <span className="text-ink-200 group-hover:text-ink-100">{titleCase(t.tag)}</span>
              <span className="tabular-nums text-ink-400">{t.solved}/{t.total} · {pct(t.solved, t.total)}%</span>
            </div>
            <ProgressBar value={t.solved} max={t.total} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

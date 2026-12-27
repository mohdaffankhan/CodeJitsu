import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, CircleDashed, Loader2, X } from "lucide-react";
import { cn } from "../lib/cn";
import { DIFFICULTY_LABEL } from "../lib/format";
import type { Belt, Difficulty, ProblemStatus } from "../lib/types";

/* ── Brand ───────────────────────────────────────────────────────────────── */

/**
 * The cut: one katana stroke, wide at the hilt and tapering to a point,
 * catching light along its edge. It stands in for the "/" in code/jitsu.
 */
function Blade({ className, id }: { className?: string; id: string }) {
  return (
    <svg viewBox="0 0 16 32" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="var(--color-ember-700)" />
          <stop offset=".55" stopColor="var(--color-ember-500)" />
          <stop offset="1" stopColor="var(--color-ember-300)" />
        </linearGradient>
      </defs>
      {/* blade: wide at the guard, tapering to the tip, with a bright cutting edge */}
      <path d="M5.2 23.2 L8.2 24.4 L15.2 1 Z" fill={`url(#${id})`} />
      <path d="M8.2 24.4 L15.2 1" stroke="var(--color-ember-300)" strokeWidth=".7" strokeLinecap="round" opacity=".9" />
      {/* tsuba (guard) and tsuka (grip) */}
      <path d="M3 22.6 L10.4 25.6" stroke="var(--color-ink-300)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M6.6 24.6 L4.3 30.6" stroke="var(--color-ink-400)" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/** Compact mark for tight spots (workspace headers, loaders): the cut through an open ensō ring. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden>
      <defs>
        <linearGradient id="cj-mark-blade" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="var(--color-ember-700)" />
          <stop offset=".55" stopColor="var(--color-ember-500)" />
          <stop offset="1" stopColor="var(--color-ember-300)" />
        </linearGradient>
      </defs>
      {/* ensō: a brush circle left open where the blade exits */}
      <path d="M22.6 5.6 A12 12 0 1 0 27.6 13" fill="none" stroke="currentColor" strokeOpacity=".55" strokeWidth="2.2" strokeLinecap="round" className="text-ink-200" />
      <path d="M8.4 27.4 L11.6 27.4 L26.8 3.2 Z" fill="url(#cj-mark-blade)" />
    </svg>
  );
}

/** Wordmark: lowercase mono "code", the cut, "jitsu". No box, so it sits at the weight of the nav. */
export function Logo({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  return (
    <span
      className={cn(
        "group/logo inline-flex items-center font-mono leading-none font-medium tracking-[-0.04em] select-none",
        size === "lg" ? "text-[22px]" : "text-[16px]",
        className
      )}
      aria-label="CodeJitsu"
    >
      <span className="text-ink-400 transition-colors group-hover/logo:text-ink-200">code</span>
      <Blade
        id={`cj-blade-${size}`}
        className={cn(
          "mx-[0.02em] w-auto shrink-0 -translate-y-[0.08em] transition-transform duration-300 group-hover/logo:-translate-y-[0.2em] group-hover/logo:rotate-[-8deg]",
          size === "lg" ? "h-[1.55em]" : "h-[1.55em]"
        )}
      />
      <span className="text-ink-100">jitsu</span>
    </span>
  );
}

/* ── Status & difficulty ─────────────────────────────────────────────────── */

const DIFF_CLASS: Record<Difficulty, string> = {
  EASY: "text-easy bg-easy/10 ring-easy/25",
  MEDIUM: "text-medium bg-medium/10 ring-medium/25",
  HARD: "text-hard bg-hard/10 ring-hard/25",
};
export const DIFF_TEXT: Record<Difficulty, string> = { EASY: "text-easy", MEDIUM: "text-medium", HARD: "text-hard" };
export const DIFF_BG: Record<Difficulty, string> = { EASY: "bg-easy", MEDIUM: "bg-medium", HARD: "bg-hard" };

export function DifficultyBadge({ difficulty, plain, className }: { difficulty: Difficulty; plain?: boolean; className?: string }) {
  if (plain) return <span className={cn("text-[13px] font-medium", DIFF_TEXT[difficulty], className)}>{DIFFICULTY_LABEL[difficulty]}</span>;
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset", DIFF_CLASS[difficulty], className)}>
      {DIFFICULTY_LABEL[difficulty]}
    </span>
  );
}

export function StatusIcon({ status, className }: { status: ProblemStatus; className?: string }) {
  if (status === "SOLVED") return <CheckCircle2 className={cn("h-4 w-4 text-easy", className)} aria-label="Solved" />;
  if (status === "ATTEMPTED") return <CircleDashed className={cn("h-4 w-4 text-medium", className)} aria-label="Attempted" />;
  return <span className={cn("inline-block h-4 w-4", className)} />;
}

/* ── Belts ───────────────────────────────────────────────────────────────── */

export const BELT_COLORS: Record<Belt["name"], { fill: string; text: string }> = {
  White: { fill: "#e9e7e1", text: "#0b0d11" },
  Yellow: { fill: "#f4cf3a", text: "#0b0d11" },
  Orange: { fill: "#f58f2f", text: "#0b0d11" },
  Green: { fill: "#36b86a", text: "#0b0d11" },
  Blue: { fill: "#3d86f0", text: "#fff" },
  Brown: { fill: "#8a5a30", text: "#fff" },
  Black: { fill: "#15171b", text: "#fff" },
};

/** A small belt with knot, drawn in the belt's colour. */
export function BeltGlyph({ name, className }: { name: Belt["name"]; className?: string }) {
  const c = BELT_COLORS[name].fill;
  return (
    <svg viewBox="0 0 64 28" className={cn("h-5 w-auto", className)} aria-hidden>
      <rect x="1" y="9" width="62" height="10" rx="3" fill={c} stroke="rgb(255 255 255 / .18)" />
      <path d="M26 6h12l4 8-4 8H26l-4-8z" fill={c} stroke="rgb(0 0 0 / .35)" />
      <path d="M28 20 22 27M36 20l6 7" stroke={c} strokeWidth="4" strokeLinecap="round" />
      {name === "Black" && <rect x="50" y="9" width="8" height="10" fill="var(--color-ember-500)" />}
    </svg>
  );
}

export function BeltChip({ belt, className }: { belt: Pick<Belt, "name">; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full border border-ink-600 bg-ink-800 py-1 pr-3 pl-2 text-xs font-medium text-ink-200", className)}>
      <BeltGlyph name={belt.name} className="h-4" />
      {belt.name} belt
    </span>
  );
}

/* ── Feedback ────────────────────────────────────────────────────────────── */

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("h-4 w-4 animate-spin", className)} />;
}

export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-ink-400">
      <Spinner className="h-5 w-5 text-ember-500" />
      <span className="text-sm">{label}…</span>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-ink-800", className)} />;
}

export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      {icon && <div className="mb-2 grid h-11 w-11 place-items-center rounded-xl border border-ink-600 bg-ink-800 text-ink-300">{icon}</div>}
      <p className="text-sm font-medium text-ink-100">{title}</p>
      {children && <div className="max-w-sm text-sm text-ink-400">{children}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <EmptyState title="Something went wrong" action={onRetry && <button className="btn btn-secondary btn-sm" onClick={onRetry}>Try again</button>}>
      {message}
    </EmptyState>
  );
}

/* ── Progress ────────────────────────────────────────────────────────────── */

export function ProgressBar({ value, max, className, barClassName }: { value: number; max: number; className?: string; barClassName?: string }) {
  const width = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-ink-700", className)}>
      <div className={cn("h-full rounded-full bg-ember-500 transition-[width] duration-700", barClassName)} style={{ width: `${width}%` }} />
    </div>
  );
}

/** Concentric-free segmented ring: easy / medium / hard arcs proportional to solved counts. */
export function DifficultyRing({
  solved,
  total,
  size = 132,
  children,
}: {
  solved: Record<Difficulty, number>;
  total: Record<Difficulty, number>;
  size?: number;
  children?: ReactNode;
}) {
  const stroke = 9;
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  const all = total.EASY + total.MEDIUM + total.HARD || 1;
  const gap = 6;
  let offset = 0;
  const segs = (["EASY", "MEDIUM", "HARD"] as Difficulty[]).map((d) => {
    const len = (total[d] / all) * C;
    const seg = { d, start: offset, len: Math.max(0, len - gap), filled: total[d] ? (solved[d] / total[d]) * Math.max(0, len - gap) : 0 };
    offset += len;
    return seg;
  });
  const colors: Record<Difficulty, string> = { EASY: "var(--color-easy)", MEDIUM: "var(--color-medium)", HARD: "var(--color-hard)" };
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {segs.map((s) => (
          <g key={s.d}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors[s.d]} strokeOpacity={0.16} strokeWidth={stroke}
              strokeDasharray={`${s.len} ${C}`} strokeDashoffset={-s.start} strokeLinecap="round" />
            {s.filled > 0 && (
              <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors[s.d]} strokeWidth={stroke}
                strokeDasharray={`${s.filled} ${C}`} strokeDashoffset={-s.start} strokeLinecap="round" className="transition-all duration-700" />
            )}
          </g>
        ))}
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

/* ── Overlays ────────────────────────────────────────────────────────────── */

export function Modal({ open, onClose, title, children, footer, className }: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div className="absolute inset-0 animate-fade-in bg-ink-950/70 backdrop-blur-sm" onClick={onClose} />
      <div role="dialog" aria-modal aria-label={title} className={cn("card relative w-full max-w-md animate-rise shadow-2xl shadow-black/50", className)}>
        <div className="flex items-center justify-between border-b border-ink-700/70 px-5 py-4">
          <h2 className="text-[15px] font-semibold">{title}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-ink-700/70 px-5 py-3">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

/* ── Tabs ────────────────────────────────────────────────────────────────── */

export function Tabs<T extends string>({ tabs, value, onChange, className }: {
  tabs: { id: T; label: ReactNode; icon?: ReactNode; disabled?: boolean }[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div role="tablist" className={cn("flex items-center gap-1", className)}>
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          disabled={t.disabled}
          onClick={() => onChange(t.id)}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium transition-colors disabled:opacity-40",
            value === t.id ? "bg-ink-750 text-ink-100" : "text-ink-400 hover:bg-ink-800 hover:text-ink-200"
          )}
        >
          {t.icon}
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Avatar({ name, className }: { name: string | null | undefined; className?: string }) {
  const initials = (name || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span className={cn("grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-ember-500 to-ember-700 text-xs font-semibold text-ink-950", className)}>
      {initials}
    </span>
  );
}

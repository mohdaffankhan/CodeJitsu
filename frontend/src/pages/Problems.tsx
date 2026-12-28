import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { BookmarkPlus, Search, Shuffle, X } from "lucide-react";
import { api } from "../lib/api";
import { useAsync } from "../lib/useAsync";
import { problemPath, titleCase } from "../lib/format";
import type { Difficulty, ProblemListItem } from "../lib/types";
import { DifficultyBadge, EmptyState, ErrorState, Skeleton, StatusIcon } from "../components/ui";
import { AddToPlaylistModal } from "../components/playlists/AddToPlaylist";
import { cn } from "../lib/cn";

type StatusFilter = "all" | "solved" | "attempted" | "todo";
const DIFFS: (Difficulty | "ALL")[] = ["ALL", "EASY", "MEDIUM", "HARD"];

export default function Problems() {
  const { data, error, loading, reload } = useAsync(api.problems, []);
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [saveFor, setSaveFor] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const q = params.get("q") ?? "";
  const difficulty = (params.get("difficulty") as Difficulty | null) ?? "ALL";
  const status = (params.get("status") as StatusFilter | null) ?? "all";
  const tag = params.get("tag") ?? "";

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (!value || value === "ALL" || value === "all") next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  // "/" focuses search, like most developer tools.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    data?.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
  }, [data]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (data ?? []).filter((p) => {
      if (needle && !p.title.toLowerCase().includes(needle) && !p.tags.some((t) => t.includes(needle))) return false;
      if (difficulty !== "ALL" && p.difficulty !== difficulty) return false;
      if (tag && !p.tags.includes(tag)) return false;
      if (status === "solved" && p.status !== "SOLVED") return false;
      if (status === "attempted" && p.status !== "ATTEMPTED") return false;
      if (status === "todo" && p.status === "SOLVED") return false;
      return true;
    });
  }, [data, q, difficulty, tag, status]);

  const counts = useMemo(() => {
    const all = data ?? [];
    return {
      solved: all.filter((p) => p.status === "SOLVED").length,
      total: all.length,
      by: (d: Difficulty) => [all.filter((p) => p.difficulty === d && p.status === "SOLVED").length, all.filter((p) => p.difficulty === d).length],
    };
  }, [data]);

  const pickRandom = () => {
    const pool = filtered.filter((p) => p.status !== "SOLVED");
    const list = pool.length ? pool : filtered;
    if (list.length) navigate(problemPath(list[Math.floor(Math.random() * list.length)]));
  };

  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Problems</h1>
          <p className="mt-1 text-sm text-ink-400">
            {data ? <>{counts.solved} of {counts.total} solved</> : "Loading the catalog"}
          </p>
        </div>
        {data && (
          <div className="flex gap-2">
            {(["EASY", "MEDIUM", "HARD"] as Difficulty[]).map((d) => {
              const [s, t] = counts.by(d);
              return (
                <button key={d} onClick={() => set("difficulty", difficulty === d ? null : d)}
                  className={cn("card min-w-24 px-3 py-2 text-left transition-colors", difficulty === d ? "border-ink-500 bg-ink-800" : "hover:bg-ink-800")}>
                  <DifficultyBadge difficulty={d} plain />
                  <p className="text-sm tabular-nums text-ink-300">{s}<span className="text-ink-500">/{t}</span></p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <input ref={searchRef} value={q} onChange={(e) => set("q", e.target.value)} placeholder="Search problems or topics" className="input h-10 pr-10 pl-9" />
          <span className="kbd absolute top-1/2 right-3 -translate-y-1/2">/</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-lg border border-ink-600 bg-ink-900 p-0.5">
            {DIFFS.map((d) => (
              <button key={d} onClick={() => set("difficulty", d)}
                className={cn("h-8 rounded-md px-3 text-[13px] transition-colors", difficulty === d ? "bg-ink-750 text-ink-100" : "text-ink-400 hover:text-ink-200")}>
                {d === "ALL" ? "All" : d[0] + d.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
          <select value={status} onChange={(e) => set("status", e.target.value)} className="input h-9 w-auto pr-8" aria-label="Status">
            <option value="all">Any status</option>
            <option value="todo">Not solved</option>
            <option value="attempted">Attempted</option>
            <option value="solved">Solved</option>
          </select>
          <select value={tag} onChange={(e) => set("tag", e.target.value)} className="input h-9 w-auto pr-8" aria-label="Topic">
            <option value="">All topics</option>
            {tags.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}
          </select>
          <button className="btn btn-secondary" onClick={pickRandom} disabled={!filtered.length} title="Open a random unsolved problem">
            <Shuffle className="h-4 w-4" /> Random
          </button>
        </div>
      </div>

      {(q || tag || difficulty !== "ALL" || status !== "all") && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-400">
          <span>{filtered.length} result{filtered.length === 1 ? "" : "s"}</span>
          {tag && <button className="chip hover:text-ink-100" onClick={() => set("tag", null)}>{titleCase(tag)} <X className="h-3 w-3" /></button>}
          <button className="text-xs text-ember-400 hover:underline" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="grid grid-cols-[2.25rem_1fr_6rem_5.5rem_2.5rem] items-center gap-3 border-b border-ink-700/70 px-4 py-2.5 text-xs font-medium text-ink-400 md:grid-cols-[2.25rem_1fr_16rem_6rem_5.5rem_2.5rem]">
          <span>Status</span>
          <span>Title</span>
          <span className="hidden md:block">Topics</span>
          <span className="text-right">Acceptance</span>
          <span>Difficulty</span>
          <span />
        </div>
        {loading && !data ? (
          <div className="space-y-2 p-4">{Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-9" />)}</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={<Search className="h-5 w-5" />} title="No problems match">Try another search or clear the filters.</EmptyState>
        ) : (
          <ul>
            {filtered.map((p: ProblemListItem, i) => (
              <li key={p.id}
                className={cn("group grid grid-cols-[2.25rem_1fr_6rem_5.5rem_2.5rem] items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-ink-800 md:grid-cols-[2.25rem_1fr_16rem_6rem_5.5rem_2.5rem]",
                  i % 2 === 1 && "bg-ink-900/40")}>
                <StatusIcon status={p.status} />
                <Link to={problemPath(p)} className="truncate font-medium text-ink-100 hover:text-ember-400">
                  <span className="mr-2 text-ink-500 tabular-nums">{p.position ?? "·"}.</span>{p.title}
                </Link>
                <span className="hidden gap-1.5 overflow-hidden md:flex">
                  {p.tags.slice(0, 2).map((t) => (
                    <button key={t} onClick={() => set("tag", t)} className="chip shrink-0 hover:text-ink-100">{titleCase(t)}</button>
                  ))}
                </span>
                <span className="text-right text-ink-300 tabular-nums">{p.acceptanceRate === null ? "–" : `${p.acceptanceRate}%`}</span>
                <DifficultyBadge difficulty={p.difficulty} plain />
                <button onClick={() => setSaveFor(p.id)} className="btn btn-ghost btn-icon opacity-0 group-hover:opacity-100 focus:opacity-100" aria-label={`Save ${p.title} to a playlist`}>
                  <BookmarkPlus className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <AddToPlaylistModal problemId={saveFor} open={saveFor !== null} onClose={() => setSaveFor(null)} />
    </div>
  );
}

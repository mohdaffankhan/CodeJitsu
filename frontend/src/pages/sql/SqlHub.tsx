import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CheckCircle2, Cpu, Database, FlaskConical, Layers, ShieldCheck, Swords, Terminal } from "lucide-react";
import { api } from "../../lib/api";
import { useAsync } from "../../lib/useAsync";
import { cn } from "../../lib/cn";
import { DIFFICULTY_LABEL, pct } from "../../lib/format";
import { sqlEngine } from "../../lib/sql/client";
import type { Difficulty, SqlTrackItem } from "../../lib/types";
import { DifficultyBadge, ErrorState, ProgressBar, Skeleton, StatusIcon } from "../../components/ui";
import { EngineBadge } from "../../components/sql/EngineBadge";

const sqlPath = (p: { slug: string }) => `/sql/${p.slug}`;

export default function SqlHub() {
  const { data, error, loading, reload } = useAsync(() => api.sqlTrack(), []);
  const [difficulty, setDifficulty] = useState<Difficulty | "ALL">("ALL");

  // Warm up Postgres while the learner reads the page.
  useEffect(() => {
    void sqlEngine.boot().catch(() => undefined);
  }, []);

  const lessons = useMemo(() => data?.chapters.filter((c) => c.track === "lesson") ?? [], [data]);
  const challenges = useMemo(() => data?.chapters.filter((c) => c.track === "challenge").flatMap((c) => c.problems) ?? [], [data]);
  const next = useMemo(
    () => lessons.flatMap((c) => c.problems).find((p) => p.status !== "SOLVED") ?? challenges.find((p) => p.status !== "SOLVED") ?? null,
    [lessons, challenges]
  );

  if (error) return <ErrorState message={error} onRetry={reload} />;

  const progress = data?.progress;
  const shown = difficulty === "ALL" ? challenges : challenges.filter((c) => c.difficulty === difficulty);

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-850 px-6 py-8 sm:px-8">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-ember-500/10 blur-3xl" aria-hidden />
        <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="eyebrow mb-3 flex items-center gap-2"><Database className="h-3.5 w-3.5" /> SQL Lab</p>
            <h1 className="text-3xl font-semibold tracking-tight text-ink-100 sm:text-4xl">
              Learn SQL on a real Postgres,<br className="hidden sm:block" /> right in your browser.
            </h1>
            <p className="mt-3 max-w-xl text-ink-300">
              Every query runs instantly on PostgreSQL compiled to WebAssembly — no setup, no waiting on a server. Submit, and your answer is graded
              against hidden datasets so it has to be right, not just right on the sample.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {next ? (
                <Link to={sqlPath(next)} className="btn btn-primary">
                  {progress && progress.lesson.solved + progress.challenge.solved > 0 ? "Continue" : "Start the course"}: {next.title}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                loading && <Skeleton className="h-10 w-56" />
              )}
              <Link to="/sql/playground" className="btn btn-secondary"><Terminal className="h-4 w-4" /> Open the playground</Link>
              <EngineBadge />
            </div>
          </div>
          <div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <TrackStat icon={<BookOpen className="h-4 w-4" />} label="Lessons" value={progress?.lesson} />
            <TrackStat icon={<Swords className="h-4 w-4" />} label="Interview challenges" value={progress?.challenge} />
          </div>
        </div>
        <div className="relative mt-8 grid gap-3 border-t border-ink-700/60 pt-6 sm:grid-cols-3">
          <Feature icon={<Cpu className="h-4 w-4" />} title="Instant runs" body="Postgres runs in a Web Worker in this tab. A runaway query is stopped, never frozen." />
          <Feature icon={<ShieldCheck className="h-4 w-4" />} title="Honest grading" body="Submissions run server-side on hidden datasets with NULLs, ties and empty tables." />
          <Feature icon={<Layers className="h-4 w-4" />} title="See inside" body="Diff your result row by row, explore the ER diagram, and read the query plan." />
        </div>
      </section>

      {/* Course */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-ink-100">The course</h2>
            <p className="text-sm text-ink-400">One concept per lesson, from your first SELECT to window functions.</p>
          </div>
        </div>
        {loading && !data ? (
          <div className="grid gap-4 md:grid-cols-2">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-48" />)}</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {lessons.map((chapter, i) => {
              const solved = chapter.problems.filter((p) => p.status === "SOLVED").length;
              const done = solved === chapter.problems.length;
              return (
                <div key={chapter.title} className="card p-5">
                  <div className="flex items-start gap-3">
                    <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-semibold", done ? "bg-easy/15 text-easy" : "bg-ink-750 text-ink-300")}>
                      {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-ink-100">{chapter.title}</h3>
                      {chapter.description && <p className="text-sm text-ink-400">{chapter.description}</p>}
                    </div>
                    <span className="text-xs text-ink-400 tabular-nums">{solved}/{chapter.problems.length}</span>
                  </div>
                  <ProgressBar value={solved} max={chapter.problems.length} className="mt-4" />
                  <ul className="mt-3 space-y-0.5">
                    {chapter.problems.map((p) => (
                      <li key={p.id}>
                        <Link to={sqlPath(p)} className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-ink-800">
                          <StatusIcon status={p.status} className="h-4 w-4" />
                          <span className={cn("min-w-0 flex-1 truncate", p.status === "SOLVED" ? "text-ink-400" : "text-ink-200")}>{p.title}</span>
                          {p.mode === "mutation" && <span className="chip text-[10.5px]">modifies data</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Challenges */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-ink-100">Interview challenges</h2>
            <p className="text-sm text-ink-400">The SQL questions that come up again and again — in our own words and data.</p>
          </div>
          <div className="flex gap-1">
            {(["ALL", "EASY", "MEDIUM", "HARD"] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={cn("rounded-md px-3 py-1.5 text-sm", difficulty === d ? "bg-ink-750 text-ink-100" : "text-ink-400 hover:text-ink-200")}
              >
                {d === "ALL" ? "All" : DIFFICULTY_LABEL[d]}
              </button>
            ))}
          </div>
        </div>
        <div className="card overflow-hidden">
          {loading && !data ? (
            <div className="space-y-2 p-4">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-9" />)}</div>
          ) : (
            <ul className="divide-y divide-ink-800">
              {shown.map((p, i) => (
                <ChallengeRow key={p.id} p={p} index={i} />
              ))}
              {!shown.length && <li className="px-4 py-6 text-center text-sm text-ink-400">No challenges at this level yet.</li>}
            </ul>
          )}
        </div>
      </section>

      {/* Databases */}
      {data && data.databases.length > 0 && (
        <section>
          <h2 className="mb-1 text-xl font-semibold text-ink-100">Practice databases</h2>
          <p className="mb-4 text-sm text-ink-400">Open one in the playground and query it freely — create tables, change data, import a CSV.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {data.databases.map((d) => (
              <Link key={d.name} to={`/sql/playground?db=${d.name}`} className="card card-hover p-5">
                <FlaskConical className="h-5 w-5 text-ember-400" />
                <h3 className="mt-3 font-semibold text-ink-100">{d.title}</h3>
                <p className="mt-1 text-sm text-ink-400">{d.description}</p>
              </Link>
            ))}
            <Link to="/sql/playground?db=empty" className="card card-hover border-dashed p-5">
              <Terminal className="h-5 w-5 text-ink-400" />
              <h3 className="mt-3 font-semibold text-ink-100">Empty database</h3>
              <p className="mt-1 text-sm text-ink-400">Start from nothing: design a schema, or import your own CSV.</p>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

function TrackStat({ icon, label, value }: { icon: React.ReactNode; label: string; value?: { solved: number; total: number } }) {
  return (
    <div className="rounded-xl border border-ink-700/70 bg-ink-900/50 p-4">
      <div className="flex items-center gap-2 text-sm text-ink-300">{icon} {label}</div>
      {value ? (
        <>
          <p className="mt-2 text-2xl font-semibold text-ink-100 tabular-nums">
            {value.solved}<span className="text-base text-ink-500"> / {value.total}</span>
          </p>
          <ProgressBar value={value.solved} max={value.total} className="mt-2" />
          <p className="mt-1.5 text-xs text-ink-500">{pct(value.solved, value.total)}% complete</p>
        </>
      ) : (
        <Skeleton className="mt-2 h-12" />
      )}
    </div>
  );
}

function Feature({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="flex gap-3">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ember-500/10 text-ember-400">{icon}</span>
      <div>
        <p className="text-sm font-semibold text-ink-100">{title}</p>
        <p className="text-sm text-ink-400">{body}</p>
      </div>
    </div>
  );
}

function ChallengeRow({ p, index }: { p: SqlTrackItem; index: number }) {
  return (
    <li>
      <Link to={sqlPath(p)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-ink-800/60">
        <StatusIcon status={p.status} className="h-4 w-4 shrink-0" />
        <span className="w-6 shrink-0 text-right text-xs text-ink-500 tabular-nums">{index + 1}</span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink-100">{p.title}</span>
        <span className="hidden gap-1.5 md:flex">
          {p.tags.slice(0, 2).map((t) => (
            <span key={t} className="chip text-[11px]">{t}</span>
          ))}
        </span>
        <span className="hidden w-16 text-right text-xs text-ink-400 sm:block">{p.acceptanceRate === null ? "—" : `${p.acceptanceRate}%`}</span>
        <DifficultyBadge difficulty={p.difficulty} plain className="w-16 justify-end" />
      </Link>
    </li>
  );
}

import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Database, Flame, Percent, Send, Target } from "lucide-react";
import { api } from "../lib/api";
import { useAsync } from "../lib/useAsync";
import { useAuthStore } from "../store/useAuthStore";
import { languageLabel, problemPath, timeAgo, VERDICT_LABEL } from "../lib/format";
import { BeltCard, Heatmap, SolvedRing, StatTile, TopicBars } from "../components/stats/Stats";
import { PlaylistCard } from "../components/playlists/PlaylistCard";
import { DifficultyBadge, EmptyState, ErrorState, ProgressBar, Skeleton } from "../components/ui";
import { cn } from "../lib/cn";

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Burning the midnight oil" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function Dashboard() {
  const user = useAuthStore((s) => s.authUser);
  const stats = useAsync(api.stats, []);
  const playlists = useAsync(api.playlists, []);
  const problems = useAsync(api.problems, []);

  // "Continue": the first unsolved problem of the first featured playlist, else the first unsolved overall.
  const featured = playlists.data?.filter((p) => p.isPublic) ?? [];
  const solvedIds = new Set(problems.data?.filter((p) => p.status === "SOLVED").map((p) => p.id));
  const nextId = featured[0]?.problemIds.find((id) => !solvedIds.has(id));
  const next = problems.data?.find((p) => p.id === nextId) ?? problems.data?.find((p) => p.status !== "SOLVED");

  if (stats.error) return <ErrorState message={stats.error} onRetry={stats.reload} />;
  const s = stats.data;

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="animate-rise">
          <p className="eyebrow">{greeting()}</p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">{user?.name?.split(" ")[0] ?? "Learner"}, ready to train?</h1>
        </div>
        {next && (
          <Link to={problemPath(next)} className="card card-hover flex items-center gap-4 px-4 py-3">
            <div>
              <p className="eyebrow">Up next</p>
              <p className="mt-0.5 text-sm font-medium">{next.title}</p>
            </div>
            <DifficultyBadge difficulty={next.difficulty} />
            <span className="btn btn-primary btn-sm">Solve <ArrowRight className="h-3.5 w-3.5" /></span>
          </Link>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.1fr_1.4fr]">
        {s ? <BeltCard belt={s.belt} /> : <Skeleton className="h-44" />}
        {s ? <SolvedRing stats={s} /> : <Skeleton className="h-44" />}
      </section>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {s ? (
          <>
            <StatTile label="Solved" icon={<CheckCircle2 className="h-4 w-4" />} value={s.solved.total} hint={`of ${s.problems.total} problems`} />
            <StatTile label="Streak" icon={<Flame className={cn("h-4 w-4", s.streak.current > 0 && "text-ember-500")} />} value={`${s.streak.current} day${s.streak.current === 1 ? "" : "s"}`} hint={`Longest: ${s.streak.longest}`} />
            <StatTile label="Acceptance" icon={<Percent className="h-4 w-4" />} value={s.submissions.acceptanceRate === null ? "–" : `${s.submissions.acceptanceRate}%`} hint={`${s.submissions.accepted} accepted`} />
            <StatTile label="Submissions" icon={<Send className="h-4 w-4" />} value={s.submissions.total} hint="all time" />
          </>
        ) : (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        )}
      </section>

      {s?.sql && s.sql.lesson.total + s.sql.challenge.total > 0 && (
        <Link to="/sql" className="card card-hover relative flex flex-col gap-5 overflow-hidden p-5 sm:flex-row sm:items-center">
          <div className="pointer-events-none absolute -top-16 -left-10 h-40 w-40 rounded-full bg-ember-500/10 blur-3xl" aria-hidden />
          <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ember-500/15 text-ember-400"><Database className="h-5 w-5" /></span>
          <div className="relative min-w-0 flex-1">
            <p className="eyebrow">SQL Lab</p>
            <p className="mt-0.5 font-semibold text-ink-100">Real PostgreSQL in your browser — lessons, interview challenges and a playground</p>
          </div>
          <div className="relative grid w-full gap-2 sm:w-56">
            {(["lesson", "challenge"] as const).map((k) => (
              <div key={k}>
                <div className="flex justify-between text-xs text-ink-400">
                  <span>{k === "lesson" ? "Lessons" : "Challenges"}</span>
                  <span className="tabular-nums">{s.sql[k].solved}/{s.sql[k].total}</span>
                </div>
                <ProgressBar value={s.sql[k].solved} max={s.sql[k].total} className="mt-1" />
              </div>
            ))}
          </div>
          <span className="btn btn-secondary btn-sm relative">Open <ArrowRight className="h-3.5 w-3.5" /></span>
        </Link>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Featured playlists</h2>
          <Link to="/playlists" className="text-sm text-ink-400 hover:text-ink-100">All playlists</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {playlists.loading && !playlists.data
            ? Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-44" />)
            : featured.map((p) => <PlaylistCard key={p.id} playlist={p} />)}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="card p-5">
          <h2 className="mb-4 text-[15px] font-semibold">Activity</h2>
          {s ? <Heatmap data={s.heatmap} weeks={36} /> : <Skeleton className="h-28" />}
          <div className="divider my-5" />
          <h2 className="mb-3 text-[15px] font-semibold">Recent submissions</h2>
          {s && s.recentSubmissions.length === 0 && (
            <EmptyState icon={<Target className="h-5 w-5" />} title="No submissions yet">Your first accepted solution starts your streak.</EmptyState>
          )}
          <ul className="divide-y divide-ink-700/60">
            {s?.recentSubmissions.map((sub) => (
              <li key={sub.id}>
                <Link to={sub.problem ? problemPath(sub.problem) : "#"} className="flex items-center gap-3 py-2.5 text-sm hover:text-ink-100">
                  <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", sub.status === "ACCEPTED" ? "bg-easy" : "bg-hard")} />
                  <span className="min-w-0 flex-1 truncate text-ink-200">{sub.problem?.title}</span>
                  <span className={cn("hidden text-xs sm:block", sub.status === "ACCEPTED" ? "text-easy" : "text-hard")}>{VERDICT_LABEL[sub.status]}</span>
                  <span className="hidden w-20 text-xs text-ink-400 md:block">{languageLabel(sub.languageName)}</span>
                  <span className="w-16 text-right text-xs text-ink-500">{timeAgo(sub.submittedAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">Topic progress</h2>
            <Link to="/profile" className="text-xs text-ink-400 hover:text-ink-100">Details</Link>
          </div>
          {s ? <TopicBars topics={s.topics} /> : <Skeleton className="h-64" />}
        </div>
      </section>
    </div>
  );
}

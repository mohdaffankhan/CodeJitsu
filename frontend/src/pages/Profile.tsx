import { Link } from "react-router-dom";
import { CalendarDays, Code2, Flame, Trophy } from "lucide-react";
import { api } from "../lib/api";
import { useAsync } from "../lib/useAsync";
import { useAuthStore } from "../store/useAuthStore";
import { languageLabel, pct, problemPath, timeAgo, VERDICT_LABEL } from "../lib/format";
import { BeltCard, Heatmap, SolvedRing, StatTile, TopicBars } from "../components/stats/Stats";
import { Avatar, BeltChip, DifficultyBadge, EmptyState, ErrorState, PageLoader, ProgressBar } from "../components/ui";
import { cn } from "../lib/cn";

export default function Profile() {
  const user = useAuthStore((s) => s.authUser);
  const { data: s, error, loading, reload } = useAsync(api.stats, []);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading && !s) return <PageLoader />;
  if (!s || !user) return null;

  const langTotal = s.languages.reduce((a, l) => a + l.accepted, 0);

  return (
    <div className="space-y-6">
      <section className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
        <Avatar name={user.name ?? user.email} className="h-16 w-16 text-xl" />
        <div className="flex-1">
          <h1 className="text-2xl font-semibold tracking-tight">{user.name ?? "Learner"}</h1>
          <p className="text-sm text-ink-400">{user.email}</p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-500">
            <CalendarDays className="h-3.5 w-3.5" /> Training since {new Date(user.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
          </p>
        </div>
        <BeltChip belt={s.belt} className="self-start sm:self-center" />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <BeltCard belt={s.belt} />
        <SolvedRing stats={s} />
      </section>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Current streak" icon={<Flame className="h-4 w-4 text-ember-500" />} value={`${s.streak.current}d`} hint={`Longest ${s.streak.longest} days`} />
        <StatTile label="Acceptance" value={s.submissions.acceptanceRate === null ? "–" : `${s.submissions.acceptanceRate}%`} hint={`${s.submissions.accepted} of ${s.submissions.total} submissions`} />
        <StatTile label="Hard solved" icon={<Trophy className="h-4 w-4" />} value={s.solved.byDifficulty.HARD} hint={`of ${s.problems.byDifficulty.HARD}`} />
        <StatTile label="Languages" icon={<Code2 className="h-4 w-4" />} value={s.languages.length} hint={s.languages[0] ? `Mostly ${languageLabel(s.languages[0].language)}` : "None yet"} />
      </section>

      <section className="card p-5">
        <h2 className="mb-4 text-[15px] font-semibold">Activity</h2>
        <Heatmap data={s.heatmap} weeks={52} />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h2 className="mb-4 text-[15px] font-semibold">Topics</h2>
          <div className="grid gap-x-8 gap-y-3 md:grid-cols-2">
            <TopicBars topics={s.topics.slice(0, 6)} limit={6} />
            <TopicBars topics={s.topics.slice(6, 12)} limit={6} />
          </div>
        </div>
        <div className="card p-5">
          <h2 className="mb-4 text-[15px] font-semibold">Languages</h2>
          {s.languages.length === 0 ? (
            <p className="text-sm text-ink-400">Solve a problem to see your language mix.</p>
          ) : (
            <ul className="space-y-3">
              {s.languages.map((l) => (
                <li key={l.language}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span>{languageLabel(l.language)}</span>
                    <span className="text-ink-400 tabular-nums">{l.accepted} · {pct(l.accepted, langTotal)}%</span>
                  </div>
                  <ProgressBar value={l.accepted} max={langTotal} barClassName="bg-info" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-3 text-[15px] font-semibold">Recently solved</h2>
          {s.recentlySolved.length === 0 ? (
            <EmptyState title="Nothing solved yet" action={<Link to="/problems" className="btn btn-primary btn-sm">Pick a problem</Link>} />
          ) : (
            <ul className="divide-y divide-ink-700/60">
              {s.recentlySolved.map((p) => (
                <li key={p.id}>
                  <Link to={problemPath(p)} className="flex items-center gap-3 py-2.5 text-sm hover:text-ember-400">
                    <span className="flex-1 truncate">{p.title}</span>
                    <DifficultyBadge difficulty={p.difficulty} plain />
                    <span className="w-16 text-right text-xs text-ink-500">{timeAgo(p.solvedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-5">
          <h2 className="mb-3 text-[15px] font-semibold">Recent submissions</h2>
          {s.recentSubmissions.length === 0 ? (
            <EmptyState title="No submissions yet" />
          ) : (
            <ul className="divide-y divide-ink-700/60">
              {s.recentSubmissions.map((sub) => (
                <li key={sub.id}>
                  <Link to={sub.problem ? problemPath(sub.problem) : "#"} className="flex items-center gap-3 py-2.5 text-sm hover:text-ink-100">
                    <span className="flex-1 truncate text-ink-200">{sub.problem?.title}</span>
                    <span className={cn("text-xs", sub.status === "ACCEPTED" ? "text-easy" : "text-hard")}>{VERDICT_LABEL[sub.status]}</span>
                    <span className="hidden w-20 text-xs text-ink-400 sm:block">{languageLabel(sub.languageName)}</span>
                    <span className="w-16 text-right text-xs text-ink-500">{timeAgo(sub.submittedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

import { DatabaseZap, MessageSquare, ShieldAlert, Wallet } from "lucide-react";
import { api } from "../../lib/api";
import { useAsync } from "../../lib/useAsync";
import { StatTile } from "../../components/stats/Stats";
import { ErrorState, PageLoader, ProgressBar } from "../../components/ui";

const usd = (n: number) => `$${n.toFixed(n < 0.01 ? 5 : 3)}`;

/** Admin view: AI spend against budget, cache effectiveness and guardrail activity. */
export default function TutorUsage() {
  const { data: report, error, loading, reload } = useAsync(api.tutorUsage, []);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading || !report) return <PageLoader />;

  const totals = report.daily.reduce(
    (a, d) => ({ replies: a.replies + d.replies, cost: a.cost + d.costUsd, blocked: a.blocked + d.blocked, cached: a.cached + d.cached }),
    { replies: 0, cost: 0, blocked: 0, cached: 0 }
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Admin</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">AI Sensei usage</h1>
        <p className="mt-1 text-sm text-ink-400">Spend against the daily budget, cache hits and guardrail activity over the last 7 days.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Spent today" icon={<Wallet className="h-4 w-4" />} value={usd(report.spentTodayUsd)}
          hint={<div className="space-y-1.5"><span>of {usd(report.dailyBudgetUsd)} daily budget</span><ProgressBar value={report.spentTodayUsd} max={report.dailyBudgetUsd} /></div>} />
        <StatTile label="Replies" icon={<MessageSquare className="h-4 w-4" />} value={totals.replies} hint={totals.replies ? `${usd(totals.cost / totals.replies)} avg per reply` : "No replies yet"} />
        <StatTile label="From cache" icon={<DatabaseZap className="h-4 w-4" />} value={totals.cached} hint="Free, shared across learners" />
        <StatTile label="Guardrail blocks" icon={<ShieldAlert className="h-4 w-4" />} value={totals.blocked} hint={`${report.flagged.length} flagged events`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <h2 className="px-5 pt-4 pb-3 text-[15px] font-semibold">Daily</h2>
          <table className="w-full text-sm">
            <thead className="border-y border-ink-700/70 text-left text-xs text-ink-400">
              <tr><th className="px-5 py-2 font-medium">Day</th><th className="font-medium">Replies</th><th className="font-medium">Cost</th><th className="font-medium">Cached</th><th className="pr-5 font-medium">Blocked</th></tr>
            </thead>
            <tbody className="divide-y divide-ink-700/50 tabular-nums">
              {report.daily.map((d) => (
                <tr key={d.day}><td className="px-5 py-2">{new Date(d.day).toLocaleDateString()}</td><td>{d.replies}</td><td>{usd(d.costUsd)}</td><td>{d.cached}</td><td className="pr-5">{d.blocked}</td></tr>
              ))}
              {!report.daily.length && <tr><td colSpan={5} className="px-5 py-6 text-center text-ink-500">No tutor activity yet</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="card overflow-hidden">
          <h2 className="px-5 pt-4 pb-3 text-[15px] font-semibold">Top users by cost</h2>
          <table className="w-full text-sm">
            <thead className="border-y border-ink-700/70 text-left text-xs text-ink-400">
              <tr><th className="px-5 py-2 font-medium">User</th><th className="font-medium">Replies</th><th className="pr-5 font-medium">Cost</th></tr>
            </thead>
            <tbody className="divide-y divide-ink-700/50 tabular-nums">
              {report.topUsers.map((u) => (
                <tr key={u.userId}><td className="px-5 py-2 font-mono text-xs">{u.userId.slice(0, 8)}…</td><td>{u.replies}</td><td className="pr-5">{usd(u.costUsd)}</td></tr>
              ))}
              {!report.topUsers.length && <tr><td colSpan={3} className="px-5 py-6 text-center text-ink-500">Nobody yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card overflow-hidden">
        <h2 className="px-5 pt-4 pb-3 text-[15px] font-semibold">Flagged and blocked</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-y border-ink-700/70 text-left text-xs text-ink-400">
              <tr><th className="px-5 py-2 font-medium">When</th><th className="font-medium">User</th><th className="font-medium">Side</th><th className="font-medium">Reason</th><th className="pr-5 font-medium">Content</th></tr>
            </thead>
            <tbody className="divide-y divide-ink-700/50">
              {report.flagged.map((f) => (
                <tr key={f.id}>
                  <td className="px-5 py-2 whitespace-nowrap text-ink-300">{new Date(f.createdAt).toLocaleString()}</td>
                  <td className="font-mono text-xs">{f.userId.slice(0, 8)}…</td>
                  <td>{f.role === "USER" ? "input" : "output"}</td>
                  <td><span className="chip border-medium/30 text-medium">{f.flagReason ?? "blocked"}</span></td>
                  <td className="max-w-md truncate pr-5 text-ink-300" title={f.content}>{f.content}</td>
                </tr>
              ))}
              {!report.flagged.length && <tr><td colSpan={5} className="px-5 py-6 text-center text-ink-500">Nothing flagged</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import { Link } from "react-router-dom";
import { ArrowUpRight, Lock, Sparkles } from "lucide-react";
import type { PlaylistSummary } from "../../lib/types";
import { pct } from "../../lib/format";
import { ProgressBar } from "../ui";
import { cn } from "../../lib/cn";

export function PlaylistCard({ playlist, className }: { playlist: PlaylistSummary; className?: string }) {
  const done = playlist.problemCount > 0 && playlist.solvedCount === playlist.problemCount;
  return (
    <Link to={`/playlists/${playlist.id}`} className={cn("card card-hover group relative flex flex-col overflow-hidden p-5", className)}>
      {playlist.isPublic && <div className="absolute -top-20 -right-12 h-40 w-40 rounded-full bg-ember-500/15 blur-3xl" />}
      <div className="flex items-start justify-between gap-3">
        <span className={cn("chip", playlist.isPublic && "border-ember-500/30 bg-ember-500/10 text-ember-300")}>
          {playlist.isPublic ? <><Sparkles className="h-3 w-3" /> Featured</> : <><Lock className="h-3 w-3" /> Private</>}
        </span>
        <ArrowUpRight className="h-4 w-4 text-ink-500 transition-colors group-hover:text-ink-200" />
      </div>
      <h3 className="mt-4 text-base font-semibold">{playlist.title}</h3>
      {playlist.description && <p className="mt-1.5 line-clamp-2 text-sm text-ink-400">{playlist.description}</p>}
      <div className="mt-auto pt-5">
        <div className="mb-2 flex items-center justify-between text-xs text-ink-400">
          <span className="flex gap-2.5">
            <span className="text-easy">{playlist.difficulty.EASY} easy</span>
            <span className="text-medium">{playlist.difficulty.MEDIUM} med</span>
            <span className="text-hard">{playlist.difficulty.HARD} hard</span>
          </span>
          <span className="tabular-nums">{done ? "Complete" : `${playlist.solvedCount}/${playlist.problemCount} · ${pct(playlist.solvedCount, playlist.problemCount)}%`}</span>
        </div>
        <ProgressBar value={playlist.solvedCount} max={playlist.problemCount} barClassName={done ? "bg-easy" : undefined} />
      </div>
    </Link>
  );
}

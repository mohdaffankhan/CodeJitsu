import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, ArrowRight, ListX, Sparkles, Trash2, X } from "lucide-react";
import { api } from "../lib/api";
import { apiErrorMessage } from "../lib/axios";
import { useAsync } from "../lib/useAsync";
import { pct, problemPath, titleCase } from "../lib/format";
import { DifficultyBadge, EmptyState, ErrorState, Modal, PageLoader, ProgressBar, StatusIcon } from "../components/ui";

export default function PlaylistPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useAsync(() => api.playlist(id), [id]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading && !data) return <PageLoader />;
  if (!data) return null;

  const solved = data.problems.filter((p) => p.status === "SOLVED").length;
  const next = data.problems.find((p) => p.status !== "SOLVED");

  const remove = async (problemId: string) => {
    try {
      await api.removeFromPlaylist(data.id, [problemId]);
      await reload();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not remove the problem"));
    }
  };
  const destroy = async () => {
    try {
      await api.deletePlaylist(data.id);
      toast.success("Playlist deleted");
      navigate("/playlists");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not delete the playlist"));
    }
  };

  return (
    <div className="space-y-6">
      <Link to="/playlists" className="inline-flex items-center gap-1.5 text-sm text-ink-400 hover:text-ink-100"><ArrowLeft className="h-4 w-4" /> Playlists</Link>

      <div className="card relative overflow-hidden p-6">
        {data.isPublic && <div className="absolute -top-24 -right-20 h-64 w-64 rounded-full bg-ember-500/15 blur-3xl" />}
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            {data.isPublic && <span className="chip mb-3 border-ember-500/30 bg-ember-500/10 text-ember-300"><Sparkles className="h-3 w-3" /> Featured by CodeJitsu</span>}
            <h1 className="text-2xl font-semibold tracking-tight">{data.title}</h1>
            {data.description && <p className="mt-2 text-sm leading-relaxed text-ink-300">{data.description}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {data.isOwner && !data.isPublic && (
              <button className="btn btn-ghost btn-danger" onClick={() => setConfirmDelete(true)}><Trash2 className="h-4 w-4" /> Delete</button>
            )}
            {next && <Link to={problemPath(next)} className="btn btn-primary">{solved ? "Continue" : "Start"} <ArrowRight className="h-4 w-4" /></Link>}
          </div>
        </div>
        <div className="relative mt-6">
          <div className="mb-2 flex justify-between text-xs text-ink-400">
            <span>{solved} of {data.problems.length} solved</span>
            <span className="tabular-nums">{pct(solved, data.problems.length)}%</span>
          </div>
          <ProgressBar value={solved} max={data.problems.length} className="h-2" barClassName={solved === data.problems.length && solved > 0 ? "bg-easy" : undefined} />
        </div>
      </div>

      <div className="card overflow-hidden">
        {data.problems.length === 0 ? (
          <EmptyState icon={<ListX className="h-5 w-5" />} title="This playlist is empty"
            action={<Link to="/problems" className="btn btn-secondary btn-sm">Browse problems</Link>}>
            Add problems from the problem list with the bookmark button.
          </EmptyState>
        ) : (
          <ol>
            {data.problems.map((p, i) => (
              <li key={p.id} className="group flex items-center gap-4 border-b border-ink-700/50 px-4 py-3 last:border-0 hover:bg-ink-800">
                <span className="w-6 text-right text-sm text-ink-500 tabular-nums">{i + 1}</span>
                <StatusIcon status={p.status} />
                <Link to={problemPath(p)} className="min-w-0 flex-1 truncate text-sm font-medium hover:text-ember-400">{p.title}</Link>
                <span className="hidden gap-1.5 sm:flex">{p.tags.slice(0, 2).map((t) => <span key={t} className="chip">{titleCase(t)}</span>)}</span>
                <DifficultyBadge difficulty={p.difficulty} className="w-16 justify-center" />
                {data.isOwner && !data.isPublic && (
                  <button className="btn btn-ghost btn-icon opacity-0 group-hover:opacity-100" onClick={() => remove(p.id)} aria-label={`Remove ${p.title}`}><X className="h-4 w-4" /></button>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>

      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete playlist?"
        footer={<>
          <button className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>Cancel</button>
          <button className="btn bg-hard text-ink-950 hover:bg-hard/90" onClick={destroy}>Delete</button>
        </>}>
        <p className="text-sm text-ink-300">“{data.title}” will be deleted. Your solved problems and submissions are not affected.</p>
      </Modal>
    </div>
  );
}

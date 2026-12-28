import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ListPlus, Plus } from "lucide-react";
import { api } from "../lib/api";
import { useAsync } from "../lib/useAsync";
import { PlaylistCard } from "../components/playlists/PlaylistCard";
import { CreatePlaylistModal } from "../components/playlists/AddToPlaylist";
import { EmptyState, ErrorState, Skeleton } from "../components/ui";

export default function Playlists() {
  const { data, error, loading, reload } = useAsync(api.playlists, []);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const featured = data?.filter((p) => p.isPublic) ?? [];
  const mine = data?.filter((p) => p.isOwner && !p.isPublic) ?? [];

  return (
    <div className="space-y-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Playlists</h1>
          <p className="mt-1 text-sm text-ink-400">Curated study paths, plus your own collections.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> New playlist</button>
      </div>

      <section>
        <h2 className="eyebrow mb-4">Featured</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {loading && !data ? [0, 1].map((i) => <Skeleton key={i} className="h-48" />) : featured.map((p) => <PlaylistCard key={p.id} playlist={p} />)}
        </div>
      </section>

      <section>
        <h2 className="eyebrow mb-4">Your playlists</h2>
        {data && mine.length === 0 ? (
          <div className="card">
            <EmptyState icon={<ListPlus className="h-5 w-5" />} title="No playlists yet"
              action={<button className="btn btn-secondary btn-sm" onClick={() => setCreating(true)}><Plus className="h-3.5 w-3.5" /> Create one</button>}>
              Group problems you want to revisit, or build your own study plan. Save problems from the problem list or the editor.
            </EmptyState>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {mine.map((p) => <PlaylistCard key={p.id} playlist={p} />)}
          </div>
        )}
      </section>
      <CreatePlaylistModal open={creating} onClose={() => setCreating(false)} onCreated={(id) => navigate(`/playlists/${id}`)} />
    </div>
  );
}

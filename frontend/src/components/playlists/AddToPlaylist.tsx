import { useState } from "react";
import { Check, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../lib/api";
import { apiErrorMessage } from "../../lib/axios";
import { useAsync } from "../../lib/useAsync";
import { Modal, Spinner } from "../ui";
import { cn } from "../../lib/cn";

export function CreatePlaylistModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const pl = await api.createPlaylist({ title: title.trim(), description: description.trim() || undefined });
      toast.success("Playlist created");
      setTitle("");
      setDescription("");
      onCreated(pl.id);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not create the playlist"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="New playlist"
      footer={<>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={save} disabled={!title.trim() || saving}>{saving && <Spinner />} Create</button>
      </>}>
      <div className="space-y-4">
        <label className="block">
          <span className="label">Title</span>
          <input className="input" value={title} maxLength={60} autoFocus onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Graph warm-ups" onKeyDown={(e) => e.key === "Enter" && save()} />
        </label>
        <label className="block">
          <span className="label">Description <span className="text-ink-500">(optional)</span></span>
          <textarea className="textarea" rows={3} value={description} maxLength={300} onChange={(e) => setDescription(e.target.value)} />
        </label>
      </div>
    </Modal>
  );
}

/** Toggle a problem in and out of the user's own playlists. */
export function AddToPlaylistModal({ problemId, open, onClose }: { problemId: string | null; open: boolean; onClose: () => void }) {
  const { data, loading, reload } = useAsync(() => (open ? api.playlists() : Promise.resolve([])), [open]);
  const [busy, setBusy] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const mine = (data ?? []).filter((p) => p.isOwner);

  const toggle = async (playlistId: string, inList: boolean) => {
    if (!problemId) return;
    setBusy(playlistId);
    try {
      if (inList) await api.removeFromPlaylist(playlistId, [problemId]);
      else await api.addToPlaylist(playlistId, [problemId]);
      await reload();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not update the playlist"));
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <Modal open={open && !creating} onClose={onClose} title="Save to playlist"
        footer={<button className="btn btn-secondary btn-sm" onClick={() => setCreating(true)}><Plus className="h-3.5 w-3.5" /> New playlist</button>}>
        {loading && !data ? (
          <div className="py-6 text-center"><Spinner className="mx-auto text-ember-500" /></div>
        ) : mine.length === 0 ? (
          <p className="py-4 text-center text-sm text-ink-400">You have no playlists yet.</p>
        ) : (
          <ul className="-mx-2 max-h-72 space-y-0.5 overflow-y-auto">
            {mine.map((p) => {
              const inList = Boolean(problemId && p.problemIds.includes(problemId));
              return (
                <li key={p.id}>
                  <button onClick={() => toggle(p.id, inList)} disabled={busy !== null}
                    className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm hover:bg-ink-800">
                    <span className={cn("grid h-5 w-5 place-items-center rounded-md border", inList ? "border-ember-500 bg-ember-500 text-ink-950" : "border-ink-500")}>
                      {busy === p.id ? <Spinner className="h-3 w-3" /> : inList && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span className="flex-1 truncate">{p.title}</span>
                    <span className="text-xs text-ink-500">{p.problemCount}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Modal>
      <CreatePlaylistModal open={open && creating} onClose={() => setCreating(false)} onCreated={async () => { setCreating(false); await reload(); }} />
    </>
  );
}

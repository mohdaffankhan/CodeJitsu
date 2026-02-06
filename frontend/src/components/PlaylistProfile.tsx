import { useEffect, useState } from "react";
import { usePlaylistStore } from "../store/usePlaylistStore";
import type { Playlist, PlaylistFormData } from "../lib/types";
import { Link } from "react-router-dom";
import { BookOpen, ChevronDown, ChevronUp, Clock, List, Tag, ExternalLink, Plus } from "lucide-react";
import CreatePlaylistModal from "./CreatePlaylistModal";

// reuse Playlist and PlaylistProblemItem from lib/types.ts

const PlaylistProfile: React.FC = () => {
  const { createPlaylist, getAllPlaylists, playlists, deletePlaylist } = usePlaylistStore() as unknown as {
    createPlaylist: (playlistData: any) => Promise<any>;
    getAllPlaylists: () => Promise<void>;
    playlists: Playlist[];
    deletePlaylist: (id: string) => Promise<void>;
  };
  const [expandedPlaylist, setExpandedPlaylist] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    getAllPlaylists();
  }, [getAllPlaylists]);

  const togglePlaylist = (id: string) => {
    setExpandedPlaylist((prev) => (prev === id ? null : id));
  };
  const handleCreatePlaylist = async (data: PlaylistFormData) => {
    try {
      await createPlaylist({ title: data.title, description: data.description });
      setIsCreateModalOpen(false);
    } catch (err) {
      console.error("Failed to create playlist", err);
    }
  };
  const handleDelete = async (id: string) => {
    await deletePlaylist(id);
  };

  const getDifficultyBadge = (difficulty: string | undefined) => {
    switch (difficulty) {
      case "EASY":
        return <span className="badge badge-success">Easy</span>;
      case "MEDIUM":
        return <span className="badge badge-warning">Medium</span>;
      case "HARD":
        return <span className="badge badge-error">Hard</span>;
      default:
        return <span className="badge">Unknown</span>;
    }
  };

  const formatDate = (dateString: string | undefined) => {
    const date = new Date(dateString ?? Date.now());
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  return (
    <div className="p-4 bg-base-200 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-primary">My Playlists</h2>
          <button className="btn btn-primary gap-2" onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Create Playlist
          </button>
        </div>

        {playlists.length === 0 ? (
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body items-center text-center">
              <h3 className="text-xl font-medium">No playlists found</h3>
              <p className="text-base-content/70">Create your first playlist to organize problems!</p>
              <div className="card-actions justify-center mt-4">
                <button className="btn btn-primary gap-2" onClick={() => setIsCreateModalOpen(true)}>
                  <Plus className="w-4 h-4" />
                  Create Playlist
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {playlists.map((playlist) => (
              <div key={playlist.id} className="card bg-base-100 shadow-xl">
                <div className="card-body p-4">
                  {/* Playlist Header */}
                  <div
                    className="flex justify-between items-center cursor-pointer"
                    onClick={() => togglePlaylist(playlist.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="avatar placeholder flex items-center justify-center">
                        <div className="bg-primary text-primary-content rounded-lg w-12 items-center">
                          <BookOpen size={24} />
                        </div>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold">{playlist.name}</h3>
                        <div className="flex items-center gap-2 mt-1 text-sm text-base-content/70">
                          <div className="flex items-center gap-1">
                            <List size={14} />
                            <span>{(playlist.problems ?? []).length} problems</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock size={14} />
                            <span>Created {formatDate(playlist.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <button className="btn btn-ghost btn-sm">
                      {expandedPlaylist === playlist.id ? <ChevronUp /> : <ChevronDown />}
                    </button>
                  </div>

                  {/* Description */}
                  <p className="text-base-content/80 mt-1">{playlist.description}</p>

                  {/* Expanded Problems List */}
                  {expandedPlaylist === playlist.id && (
                    <div className="mt-4 pt-4 border-t border-base-300">
                      <h4 className="text-lg font-semibold mb-3">Problems in this playlist</h4>

                      {!playlist.problems || playlist.problems.length === 0 ? (
                        <div className="alert">
                          <span>No problems added to this playlist yet.</span>
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="table table-zebra w-full">
                            <thead>
                              <tr>
                                <th>Problem</th>
                                <th>Difficulty</th>
                                <th>Tags</th>
                                <th className="text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(playlist.problems ?? []).map((item) => (
                                <tr key={item.id} className="hover">
                                  <td className="font-medium">{item.problem?.title ?? "Unknown"}</td>
                                  <td>{getDifficultyBadge(item.problem?.difficulty)}</td>
                                  <td>
                                    <div className="flex flex-wrap gap-1">
                                      {item.problem?.tags &&
                                        item.problem.tags.map((tag: string, idx: number) => (
                                          <div key={idx} className="badge badge-outline badge-sm">
                                            <Tag size={10} className="mr-1" />
                                            {tag}
                                          </div>
                                        ))}
                                    </div>
                                  </td>
                                  <td className="text-right">
                                    <Link
                                      to={`/problem/${item.problem?.id ?? ""}`}
                                      className="btn btn-xs btn-outline btn-primary"
                                    >
                                      <ExternalLink size={12} />
                                      Solve
                                    </Link>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      <div className="flex justify-between items-center mt-4">
                        <button onClick={() => handleDelete(playlist.id)} className="btn btn-sm btn-error">
                          Delete Playlist
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <CreatePlaylistModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreatePlaylist}
      />
    </div>
  );
};

export default PlaylistProfile;

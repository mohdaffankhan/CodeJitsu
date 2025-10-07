import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import type { Playlist } from "../lib/types";
type PlaylistStore = {
  playlists: Playlist[];
  currentPlaylist: Playlist | null;
  isLoading: boolean;
  error: string | null;
  createPlaylist: (playlistData: any) => Promise<any>;
  getAllPlaylists: () => Promise<void>;
  getPlaylistDetails: (playlistId: string) => Promise<void>;
  addProblemToPlaylist: (playlistId: string, problemIds: string[]) => Promise<void>;
  removeProblemFromPlaylist: (playlistId: string, problemIds: string[]) => Promise<void>;
  deletePlaylist: (playlistId: string) => Promise<void>;
};

export const usePlaylistStore = create<PlaylistStore>((set, get) => ({
  playlists: [],
  currentPlaylist: null,
  isLoading: false,
  error: null,

  createPlaylist: async (playlistData: any) => {
    try {
      set({ isLoading: true });
      const response = await axiosInstance.post("/playlist/create-playlist", playlistData);
      // API returns { data: { ...playlist } }
      const apiPlaylist = response.data?.data;
      const normalized: Playlist = {
        id: apiPlaylist.id,
        name: apiPlaylist.title ?? apiPlaylist.name,
        title: apiPlaylist.title,
        description: apiPlaylist.description,
        userId: apiPlaylist.userId,
        problems: apiPlaylist.problems ?? [],
        createdAt: apiPlaylist.createdAt,
        updatedAt: apiPlaylist.updatedAt,
      };

      set((state: PlaylistStore) => ({
        playlists: [...(state.playlists || []), normalized],
      }));

      toast.success("Playlist created successfully");
      return normalized;
    } catch (err: any) {
      console.error("Error creating playlist:", err);
      const message = err?.response?.data?.error || "Failed to create playlist";
      toast.error(message);
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  getAllPlaylists: async () => {
    try {
      set({ isLoading: true });
      const response = await axiosInstance.get("/playlist/get-playlists");
      // API returns { data: [ ... ] }
      const apiList = response.data?.data ?? [];
      const normalized = (apiList as any[]).map((p) => ({
        id: p.id,
        name: p.title ?? p.name,
        title: p.title,
        description: p.description,
        userId: p.userId,
        problems: p.problems ?? [],
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      }));
      set({ playlists: normalized });
    } catch (err: any) {
      console.error("Error fetching playlists:", err);
      toast.error("Failed to fetch playlists");
    } finally {
      set({ isLoading: false });
    }
  },

  getPlaylistDetails: async (playlistId: string) => {
    try {
      set({ isLoading: true });
      const response = await axiosInstance.get(`/playlist/get-playlist/${playlistId}`);
      const apiPlaylist = response.data?.data;
      if (apiPlaylist) {
        const normalized: Playlist = {
          id: apiPlaylist.id,
          name: apiPlaylist.title ?? apiPlaylist.name,
          title: apiPlaylist.title,
          description: apiPlaylist.description,
          userId: apiPlaylist.userId,
          problems: apiPlaylist.problems ?? [],
          createdAt: apiPlaylist.createdAt,
          updatedAt: apiPlaylist.updatedAt,
        };
        set({ currentPlaylist: normalized });
      } else {
        set({ currentPlaylist: null });
      }
    } catch (err: any) {
      console.error("Error fetching playlist details:", err);
      toast.error("Failed to fetch playlist details");
    } finally {
      set({ isLoading: false });
    }
  },

  addProblemToPlaylist: async (playlistId: string, problemIds: string[]) => {
    try {
      set({ isLoading: true });
      await axiosInstance.post(`/playlist/add-problem/${playlistId}`, {
        problemIds,
      });

      toast.success("Problem added to playlist");

      // Refresh the playlist details
      // Try to refresh details if currently viewing
      if (get().currentPlaylist?.id === playlistId) {
        await get().getPlaylistDetails(playlistId);
      } else {
        // otherwise refresh the playlists list
        await get().getAllPlaylists();
      }
    } catch (err: any) {
      console.error("Error adding problem to playlist:", err);
      toast.error("Failed to add problem to playlist");
    } finally {
      set({ isLoading: false });
    }
  },

  removeProblemFromPlaylist: async (playlistId: string, problemIds: string[]) => {
    try {
      set({ isLoading: true });
      await axiosInstance.patch(`/playlist/remove-problem/${playlistId}`, {
        problemIds,
      });

      toast.success("Problem removed from playlist");

      // Refresh the playlist details
      if (get().currentPlaylist?.id === playlistId) {
        await get().getPlaylistDetails(playlistId);
      } else {
        await get().getAllPlaylists();
      }
    } catch (err: any) {
      console.error("Error removing problem from playlist:", err);
      toast.error("Failed to remove problem from playlist");
    } finally {
      set({ isLoading: false });
    }
  },

  deletePlaylist: async (playlistId: string) => {
    try {
      set({ isLoading: true });
      await axiosInstance.delete(`/playlist/delete-playlist/${playlistId}`);

      // Remove locally
      set((state: PlaylistStore) => ({
        playlists: state.playlists.filter((p) => p.id !== playlistId),
      }));

      // Also try to refresh from server to keep consistent
      try {
        await get().getAllPlaylists();
      } catch {
        /* ignore refresh errors */
      }

      toast.success("Playlist deleted successfully");
    } catch (err: any) {
      console.error("Error deleting playlist:", err);
      toast.error("Failed to delete playlist");
    } finally {
      set({ isLoading: false });
    }
  },
}));

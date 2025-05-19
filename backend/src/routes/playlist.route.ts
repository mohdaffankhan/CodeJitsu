import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware";
import {
    addProblemToPlaylist,
  createPlaylist,
  deletePlaylist,
  getAllPlaylists,
  getPlaylistById,
  removeProblemFromPlaylist,
} from "../controllers/playlist.controller";

const router = Router();

router.post("/create-playlist", authenticate, createPlaylist);
router.get("/get-playlist/:playlistId", authenticate, getPlaylistById);
router.get("/get-playlists", authenticate, getAllPlaylists);
router.post("/add-problem/:playlistId", authenticate, addProblemToPlaylist);
router.delete("/delete-playlist/:playlistId", authenticate, deletePlaylist);
router.patch("/remove-problem/:playlistId", authenticate, removeProblemFromPlaylist);

export default router;

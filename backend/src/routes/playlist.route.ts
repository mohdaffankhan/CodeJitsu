import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware";
import {
  createPlaylist,
  getAllPlaylists,
  getPlaylistById,
} from "../controllers/playlist.controller";

const router = Router();

router.post("/create-playlist", authenticate, createPlaylist);
router.get("/get-playlist/:playlistId", authenticate, getPlaylistById);
router.get("/get-playlists", authenticate, getAllPlaylists);

export default router;

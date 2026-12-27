import { Router } from "express";
import { authenticate, checkAdmin } from "../middlewares/authMiddleware";
import { chat, history, status, usage } from "../controllers/tutor.controller";

const router = Router();

router.get("/admin/usage", authenticate, checkAdmin, usage);
router.get("/:problemId/status", authenticate, status);
router.get("/:problemId/history", authenticate, history);
router.post("/:problemId/chat", authenticate, chat);

export default router;

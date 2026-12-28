import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware";
import { getMyStats } from "../controllers/stats.controller";

const router = Router();

router.get("/me", authenticate, getMyStats);

export default router;

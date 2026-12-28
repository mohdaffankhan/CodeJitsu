import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware";
import { userRateLimit } from "../middlewares/userRateLimit";
import { runCode } from "../controllers/execute.controller";

const router = Router();

router.post("/run/:problemId", authenticate, userRateLimit("run", 20, 60), runCode);

export default router;

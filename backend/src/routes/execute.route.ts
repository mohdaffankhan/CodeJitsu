import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware";
import { runCode } from "../controllers/execute.controller";

const router = Router();

router.post("/run/:problemId", authenticate, runCode);

export default router;
import { Router } from "express";
import { submitCode } from "../controllers/submission.controller";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.post("/submit/:problemId", authenticate, submitCode);

export default router;
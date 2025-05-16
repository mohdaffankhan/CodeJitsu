import { Router } from "express";
import { getAllSubmissions, submitCode } from "../controllers/submission.controller";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.post("/submit/:problemId", authenticate, submitCode);
router.get("/get-submissions", authenticate, getAllSubmissions);

export default router;
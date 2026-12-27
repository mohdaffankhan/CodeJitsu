import { Router } from "express";
import { getAllSubmissionForProblem, getAllSubmissions, getSubmissionForProblem, submitCode } from "../controllers/submission.controller";
import { authenticate } from "../middlewares/authMiddleware";
import { userRateLimit } from "../middlewares/userRateLimit";

const router = Router();

router.post("/submit/:problemId", authenticate, userRateLimit("submit", 10, 60), submitCode);
router.get("/get-submissions", authenticate, getAllSubmissions);
router.get("/get-submissions/:problemId", authenticate, getSubmissionForProblem);
router.get("/get-submissions-count/:problemId", authenticate, getAllSubmissionForProblem);

export default router;
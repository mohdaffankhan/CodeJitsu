import { Router } from "express";
import { getAllSubmissionForProblem, getAllSubmissions, getSubmissionForProblem, submitCode } from "../controllers/submission.controller";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.post("/submit/:problemId", authenticate, submitCode);
router.get("/get-submissions", authenticate, getAllSubmissions);
router.get("/get-submissions/:problemId", authenticate, getSubmissionForProblem);
router.get("/get-submissions-count/:problemId", authenticate, getAllSubmissionForProblem);

export default router;
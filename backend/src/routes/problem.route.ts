import { Router } from "express";
import { createProblem } from "../controllers/problem.controller";
import { authenticate, checkAdmin } from "../middlewares/authMiddleware";

const router = Router();

router.post('/create-problem', authenticate, checkAdmin, createProblem);

export default router;
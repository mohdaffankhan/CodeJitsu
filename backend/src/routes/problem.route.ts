import { Router } from "express";
import { createProblem, getProblemById } from "../controllers/problem.controller";
import { authenticate, checkAdmin } from "../middlewares/authMiddleware";

const router = Router();

router.post('/create-problem', authenticate, checkAdmin, createProblem); // Create a new problem (Admin only)
router.get('/get-problem/:id', getProblemById) // Get a problem by ID (Public)

export default router;
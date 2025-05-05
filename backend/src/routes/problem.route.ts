import { Router } from "express";
import { createProblem, deleteProblem, getProblemById, updateProblem } from "../controllers/problem.controller";
import { authenticate, checkAdmin } from "../middlewares/authMiddleware";

const router = Router();

router.post('/create-problem', authenticate, checkAdmin, createProblem); // Create a new problem (Admin only)
router.get('/get-problem/:id', getProblemById) // Get a problem by ID (Public)
router.put('/update-problem/:id', authenticate, checkAdmin, updateProblem); // Update a problem by ID (Admin only)
router.delete("/delete-problem/:id", authenticate, checkAdmin, deleteProblem); // Delete a problem by ID (Admin only)

export default router;
import { Router } from "express";
import {
  createProblem,
  deleteProblem,
  getAllProblems,
  getAllProblemsSolvedByUser,
  getProblemById,
  updateProblem,
} from "../controllers/problem.controller";
import { authenticate, checkAdmin } from "../middlewares/authMiddleware";

const router = Router();

router.post("/create-problem", authenticate, checkAdmin, createProblem); // Create a new problem (Admin only)
router.get("/get-problem/:id", authenticate, getProblemById); // Hidden tests & solutions only for admins
router.put("/update-problem/:id", authenticate, checkAdmin, updateProblem); // Update a problem by ID (Admin only)
router.get("/get-all-problems", authenticate, getAllProblems); // Get all problems (Public)
router.get("/get-solved-problem", authenticate, getAllProblemsSolvedByUser); // Get all problems solved by user (Public)
router.delete("/delete-problem/:id", authenticate, checkAdmin, deleteProblem); // Delete a problem by ID (Admin only)

export default router;

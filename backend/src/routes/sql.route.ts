import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware";
import { userRateLimit } from "../middlewares/userRateLimit";
import { getDatabases, getSqlProblem, getTrack, submitSql } from "../controllers/sql.controller";

const router = Router();

router.get("/track", authenticate, getTrack);
router.get("/problems/:id", authenticate, getSqlProblem); // sample dataset only; hidden datasets never leave the server
router.post("/submit/:problemId", authenticate, userRateLimit("sql-submit", 20, 60), submitSql);
router.get("/databases", authenticate, getDatabases);

export default router;

import { Router } from "express";
import { checkAuth, loginUser, logoutUser, registerUser } from "../controllers/auth.controller";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', authenticate, logoutUser);
router.get('/check', authenticate, checkAuth);

export default router;
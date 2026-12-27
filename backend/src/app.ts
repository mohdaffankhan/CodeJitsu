import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { config } from "./config/config";
import authRoutes from "./routes/auth.route";
import problemRoutes from "./routes/problem.route";
import executeRoutes from "./routes/execute.route";
import submissionRoutes from "./routes/submission.route";
import playlistRoutes from "./routes/playlist.route";
import tutorRoutes from "./routes/tutor.route";
import statsRoutes from "./routes/stats.route";
import sqlRoutes from "./routes/sql.route";
import globalErrorHandler from "./middlewares/globalErrorHandler";

const app = express();

if (config.trust_proxy) app.set("trust proxy", config.trust_proxy);
app.disable("x-powered-by");

app.use(helmet());
app.use(
  cors({
    origin: config.cors_origin,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "200kb" }));
app.use(express.urlencoded({ extended: true, limit: "50kb" }));
app.use(cookieParser());

// Brute-force protection for credential endpoints (per IP).
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => config.env === "test",
  message: { success: false, message: "Too many attempts, try again later" },
});

app.get("/", (_req, res) => {
  res.send("Welcome to CodeJitsu");
});
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/v1/auth/login", authLimiter);
app.use("/api/v1/auth/register", authLimiter);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/problems", problemRoutes);
app.use("/api/v1/execute", executeRoutes);
app.use("/api/v1/submissions", submissionRoutes);
app.use("/api/v1/playlist", playlistRoutes);
app.use("/api/v1/tutor", tutorRoutes);
app.use("/api/v1/stats", statsRoutes);
app.use("/api/v1/sql", sqlRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});
app.use(globalErrorHandler);

export default app;

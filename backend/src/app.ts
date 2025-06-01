import express from "express";
import cookieparser from "cookie-parser";
import cors from "cors";
import { config } from "./config/config";

const app = express();

app.use(express.json());
app.use(cookieparser());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: config.cors_origin,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.get("/", (req, res) => {
    res.send("Welcome to CodeJistu");
})

import authRoutes from "./routes/auth.route";
app.use("/api/v1/auth", authRoutes);

import problemRoutes from "./routes/problem.route";
app.use("/api/v1/problems", problemRoutes);

import executeRoutes from "./routes/execute.route";
app.use("/api/v1/execute", executeRoutes);

import submissionRoutes from "./routes/submission.route";
app.use("/api/v1/submissions", submissionRoutes);

import playlistRoutes from "./routes/playlist.route"
app.use("/api/v1/playlist", playlistRoutes)
// global error handler
import globalErrorHandler from "./middlewares/globalErrorHandler";
app.use(globalErrorHandler);

export default app;
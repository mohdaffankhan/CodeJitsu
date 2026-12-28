import { Response } from "express";
import { StatusCodes } from "http-status-codes";
import { z } from "zod";
import { authRequest } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/apiResponse";
import { assertAuthenticated } from "../utils/auth";
import { validateOrThrow } from "../utils/validation";
import { TutorAction } from "../generated/prisma";
import { getTutorHistory, getTutorStatus, getUsageReport, runTutorTurn, TutorEvent } from "../tutor/tutor.service";

const chatSchema = z.object({
  problemId: z.string().uuid(),
  action: z.nativeEnum(TutorAction),
  message: z.string().max(4_000).optional(), // hard cap; the guard trims further
  code: z.string().max(64 * 1024).optional(),
  language: z.string().max(20).optional(),
});

const problemParam = z.object({ problemId: z.string().uuid() });

/**
 * POST /tutor/:problemId/chat streams Server-Sent Events. The SSE response is opened
 * lazily on the first event, so validation, quota and auth failures still return
 * ordinary JSON errors with proper status codes.
 */
const chat = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  const body = validateOrThrow(chatSchema.safeParse({ ...req.body, problemId: req.params.problemId }));

  const clientGone = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) clientGone.abort();
  });

  let open = false;
  const emit = (event: TutorEvent) => {
    if (!open) {
      res.status(StatusCodes.OK);
      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.setHeader("X-Accel-Buffering", "no"); // disable proxy buffering (nginx/Caddy)
      res.flushHeaders();
      open = true;
    }
    if (!res.writableEnded) res.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
  };

  try {
    await runTutorTurn({ userId, ...body }, emit, clientGone.signal);
  } catch (err) {
    if (!open) throw err; // nothing sent yet: let the error handler reply with JSON
    emit({ type: "error", message: err instanceof Error ? err.message : "Unexpected error" });
  }
  if (!res.writableEnded) res.end();
});

const status = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  const { problemId } = validateOrThrow(problemParam.safeParse(req.params));
  res.json(new ApiResponse(StatusCodes.OK, "Tutor status", await getTutorStatus(userId, problemId)));
});

const history = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  const { problemId } = validateOrThrow(problemParam.safeParse(req.params));
  res.json(new ApiResponse(StatusCodes.OK, "Tutor history", await getTutorHistory(userId, problemId)));
});

const usage = asyncHandler(async (_req: authRequest, res: Response) => {
  res.json(new ApiResponse(StatusCodes.OK, "Tutor usage", await getUsageReport()));
});

export { chat, status, history, usage };

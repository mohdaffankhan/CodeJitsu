import { NextFunction, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { authRequest } from "./authMiddleware";
import { getKV } from "../libs/kv";
import { ApiError } from "../utils/apiError";

/**
 * Fixed-window, per-user limiter backed by the shared KV store.
 * Used for sandbox execution, which costs real CPU on the Codebox workers.
 */
export function userRateLimit(name: string, limit: number, windowSec: number) {
  return async (req: authRequest, res: Response, next: NextFunction) => {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");

    const window = Math.floor(Date.now() / 1000 / windowSec);
    const count = await getKV().incr(`rl:${name}:${userId}:${window}`, windowSec);
    res.setHeader("X-RateLimit-Limit", limit);
    res.setHeader("X-RateLimit-Remaining", Math.max(0, limit - count));
    if (count > limit) {
      res.setHeader("Retry-After", windowSec - (Math.floor(Date.now() / 1000) % windowSec));
      throw new ApiError(StatusCodes.TOO_MANY_REQUESTS, "Too many requests, slow down");
    }
    next();
  };
}

import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { ApiError } from "../utils/apiError";
import { config } from "../config/config";
import { Prisma } from "../generated/prisma";

function normalise(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return new ApiError(StatusCodes.CONFLICT, "Resource already exists");
    if (error.code === "P2025") return new ApiError(StatusCodes.NOT_FOUND, "Resource not found");
    if (error.code === "P2003") return new ApiError(StatusCodes.BAD_REQUEST, "Related resource does not exist");
  }

  // body-parser errors (malformed JSON, payload too large) carry a status
  const status = (error as { status?: number; type?: string })?.status;
  if (status && status >= 400 && status < 500) {
    return new ApiError(status, (error as Error).message || "Bad request");
  }

  const err = error instanceof Error ? error : new Error(String(error));
  return new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, "Something went wrong", undefined, err.stack);
}

const globalErrorHandler = (error: unknown, req: Request, res: Response, _next: NextFunction) => {
  const err = normalise(error);

  if (err.statusCode >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, error);
  }

  if (res.headersSent) {
    // Streaming responses (tutor SSE) may already have started; just end them.
    res.end();
    return;
  }

  const hideDetails = config.isProd && err.statusCode >= 500;
  res.status(err.statusCode).json({
    success: false,
    message: err.message,
    errors: hideDetails ? undefined : err.errors,
    stack: config.env === "development" ? err.stack : undefined,
  });
};

export default globalErrorHandler;

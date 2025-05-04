import { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/apiError";
import { config } from "../config/config";
import { StatusCodes } from "http-status-codes";

const globalErrorHandler = (
  error: ApiError | Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // If it’s not an ApiError, wrap it
  const err = error instanceof ApiError
    ? error
    : new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        error.message ?? "Something went wrong",
        undefined,
        error.stack
      );

  res.status(err.statusCode).json({
    success: err.success,
    message: err.message,
    errors: err.errors,
    stack: config.env === "development" ? err.stack : undefined
  });
};

export default globalErrorHandler
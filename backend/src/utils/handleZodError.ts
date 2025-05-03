import { SafeParseReturnType } from "zod";
import { ApiError } from "./apiError";
import { StatusCodes } from "http-status-codes";

const handleZodError = (result: SafeParseReturnType<any, any>) => {
  if (!result.success) {
    const missing = result.error.issues.find(
      (issue) =>
        issue.code === "invalid_type" && issue.received === "undefined",
    );

    if (missing) {
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        `Missing ${result.error.issues[0].path} field`,
      );
    }

    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      result.error.issues[0].message,
    );
  }

  return result.data;
};

export { handleZodError };
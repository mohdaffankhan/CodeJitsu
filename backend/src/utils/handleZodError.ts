import { SafeParseReturnType, ZodIssue } from "zod";
import { ApiError } from "./apiError";
import { StatusCodes } from "http-status-codes";

const handleZodError = (result: SafeParseReturnType<any, any>) => {
  if (!result.success) {
    // Turn each issue into a path: message string
    const errorMessages = result.error.issues.map((issue: ZodIssue) =>
      `${issue.path.join(".") || "root"}: ${issue.message}`
    );

    // If missing-field, pick a custom main message
    const missing = result.error.issues.find(
      (issue) =>
        issue.code === "invalid_type" && issue.received === "undefined",
    );
    if (missing) {
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        `Missing ${missing.path.join(".")} field`,
        errorMessages
      );
    }

    // Otherwise, throw with all messages
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      result.error.issues[0].message,
      errorMessages
    );
  }

  return result.data;
};

export { handleZodError };

import { StatusCodes, getReasonPhrase } from "http-status-codes";

class ApiError extends Error {
  public statusCode: number;
  public errors?: string | string[];
  public success: boolean;

  constructor(
    statusCode: number = StatusCodes.INTERNAL_SERVER_ERROR,
    message: string = getReasonPhrase(StatusCodes.INTERNAL_SERVER_ERROR),
    errors: unknown = [],
    stack?: string
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.success = false;

    // Normalize the 'errors' field to string or string[]
    if (errors instanceof Error) {
      this.errors = errors.message;
    } else if (typeof errors === "string") {
      this.errors = errors;
    } else if (Array.isArray(errors) && errors.every(e => typeof e === "string")) {
      this.errors = errors as string[];
    } else {
      this.errors = "An unexpected error occurred";
    }

    // Preserve stack
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export { ApiError };

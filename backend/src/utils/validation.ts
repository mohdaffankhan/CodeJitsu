import { z } from "zod";
import { handleZodError } from "./handleZodError";

export function validateOrThrow<T>(result: z.SafeParseReturnType<any, T>): T {
  if (!result.success) return handleZodError(result);
  return result.data;
}
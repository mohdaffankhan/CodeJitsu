import { z } from "zod";
import { SUPPORTED_LANGUAGES } from "../libs/codebox.lib";

const MAX_SOURCE_BYTES = 64 * 1024; // Codebox's MAX_SOURCE_SIZE

const language = z
  .string()
  .transform((s) => s.toUpperCase())
  .refine((s) => (SUPPORTED_LANGUAGES as string[]).includes(s), {
    message: `Language must be one of: ${SUPPORTED_LANGUAGES.join(", ")}`,
  });

const sourceCode = z
  .string()
  .min(1, { message: "Code is required" })
  .refine((s) => Buffer.byteLength(s, "utf8") <= MAX_SOURCE_BYTES, { message: "Code exceeds 64KB" });

const submissionSchema = z.object({
  sourceCode,
  language,
  problemId: z.string().uuid({ message: "Invalid problem id" }),
});

const runSchema = submissionSchema.extend({
  // Optional custom input from the editor; capped to keep the sandbox cheap.
  stdin: z.string().max(10_000).optional(),
  // Console test cases for catalog problems: each is one JSON value per line.
  inputs: z.array(z.string().max(20_000)).max(6).optional(),
  expectedOutput: z.string().max(10_000).optional(),
});

const submissionQuerySchema = z.object({
  problemId: z.string().uuid({ message: "Invalid problem id" }),
});

const validateSubmission = (data: unknown) => submissionSchema.safeParse(data);
const validateRun = (data: unknown) => runSchema.safeParse(data);
const validateSubmissionQuery = (query: unknown) => submissionQuerySchema.safeParse(query);

export { validateSubmission, validateRun, validateSubmissionQuery };

import { z } from "zod";
import { Difficulty } from "../generated/prisma";

// Allow anything that can be JSON-serialized
export const JsonValue: z.ZodType<any> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(JsonValue),
    z.record(JsonValue),
  ])
);

export const TestCaseSchema = z.object({
  input: JsonValue,
  output: JsonValue,
  explanation: z.string().optional(),
  isSample: z.boolean().optional(), // visible to users; others are hidden
});

// Hints are a list; a single string (older clients) becomes a one-item list.
const Hints = z
  .union([z.string(), z.array(z.string())])
  .transform((h) => (Array.isArray(h) ? h : h.trim() ? [h] : []));

const createProblemSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  description: z.string().min(1, { message: "Description is required" }),
  difficulty: z.nativeEnum(Difficulty),
  tags: z.array(z.string()).min(1, { message: "At least one tag is required" }),
  examples: z.array(
    z.object({
      input: JsonValue,
      output: JsonValue,
      explanation: z.string().optional(),
    })
  ),
  constraints: z.array(z.string()),
  hints: Hints.optional(),
  editorial: z.string().optional(),

  testCases: z.array(TestCaseSchema).min(1, { message: "At least one test case is required" }).max(100),
  codeSnippets: z.record(z.string(), z.string()),
  referenceSolutions: z.record(z.string(), z.string()),
});

const updateProblemSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  difficulty: z.nativeEnum(Difficulty).optional(),
  tags: z.array(z.string()).min(1).optional(),
  examples: z
    .array(
      z.object({
        input: JsonValue,
        output: JsonValue,
        explanation: z.string().optional(),
      })
    )
    .optional(),
  constraints: z.array(z.string()).optional(),
  hints: Hints.optional(),
  editorial: z.string().optional(),
  testCases: z.array(TestCaseSchema).min(1).max(100).optional(),
  codeSnippets: z.record(z.string(), z.string()).optional(),
  referenceSolutions: z.record(z.string(), z.string()).optional(),
});

type ProblemData = z.infer<typeof createProblemSchema>;
type UpdateProblemData = z.infer<typeof updateProblemSchema>;

export type { ProblemData, UpdateProblemData };

const validateProblemData = (data: ProblemData) => {
  return createProblemSchema.safeParse(data);
};

const validateUpdatedData = (data: UpdateProblemData) => {
  return updateProblemSchema.safeParse(data);
};

export { validateProblemData, validateUpdatedData};

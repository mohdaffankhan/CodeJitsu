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
  input:       JsonValue,
  output:      JsonValue,
  explanation: z.string().optional(),
});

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
  hints: z.string().optional(),
  editorial: z.string().optional(),

  testCases: z.array(TestCaseSchema),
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
        input: z.string(),
        output: z.string(),
        explanation: z.string().optional(),
      })
    )
    .optional(),
  constraints: z.array(z.string()).optional(),
  hints: z.string().optional(),
  editorial: z.string().optional(),
  testcases: z
    .array(
      z.object({
        input: z.string().min(1),
        output: z.string().min(1),
        explanation: z.string().optional(),
      })
    )
    .optional(),
  codeSnippets: z.record(z.string(), z.string()).optional(),
  referenceSolutions: z.record(z.string(), z.string()).optional(),
});

type ProblemData = z.infer<typeof createProblemSchema>;
type UpdateProblemData = z.infer<typeof updateProblemSchema>;

const validateProblemData = (data: ProblemData) => {
  return createProblemSchema.safeParse(data);
};

const validateUpdatedData = (data: UpdateProblemData) => {
  return updateProblemSchema.safeParse(data);
};

export { validateProblemData, validateUpdatedData};

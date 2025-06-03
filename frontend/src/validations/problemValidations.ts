import { z } from "zod";

export const Difficulty = {
  EASY: "EASY",
  MEDIUM: "MEDIUM",
  HARD: "HARD",
} as const;
export type Difficulty = keyof typeof Difficulty;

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
});

export const problemSchema = z.object({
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

export type ProblemFormValues = z.infer<typeof problemSchema>;
import { z } from "zod";
import type { SolvedByData } from "../lib/types";

export const JsonValue: z.ZodType<any> = z.lazy(() =>
  z.union([z.string(), z.number(), z.boolean(), z.null(), z.array(JsonValue), z.record(z.string(), JsonValue)])
);

export const TestCaseSchema = z.object({
  input: JsonValue,
  output: JsonValue,
  explanation: z.string().optional(),
});

export const DifficultyEnum = z.enum(["EASY", "MEDIUM", "HARD"]);

export const CreateProblemSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  difficulty: DifficultyEnum,
  tags: z.array(z.string()).min(1, "At least one tag is required"),
  examples: z.array(
    z.object({
      input: JsonValue,
      output: JsonValue,
      explanation: z.string().optional(),
    })
  ),
  constraints: z.array(z.string()).min(1, "At least one constraint is required"),
  hints: z.string().optional(),
  editorial: z.string().optional(),
  testCases: z.array(TestCaseSchema),
  codeSnippets: z.record(z.string(), z.string()),
  referenceSolutions: z.record(z.string(), z.string()),
});

export type CreateProblemData = z.infer<typeof CreateProblemSchema>;


export type ProblemData = CreateProblemData & { id: string; solvedBy: SolvedByData[], createdAt: string, updatedAt: string };

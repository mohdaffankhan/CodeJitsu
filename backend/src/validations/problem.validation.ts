import { z } from "zod";
import { Difficulty } from "../generated/prisma";

const createProblemSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  description: z.string().min(1, { message: "Description is required" }),
  difficulty: z.nativeEnum(Difficulty),
  tags: z.array(z.string()).min(1, { message: "At least one tag is required" }),
  examples: z.array(
    z.object({
      input: z.string(),
      output: z.string(),
      explanation: z.string().optional(),
    })
  ),
  constraints: z.string(),
  hints: z.string().optional(),
  editorial: z.string().optional(),

  testcases: z.array(
    z.object({
      input: z.string().min(1, { message: "Input is required" }),
      output: z.string().min(1, { message: "Output is required" }),
      explanation: z.string().optional(),
    })
  ),
  codeSnippets: z.record(z.string(), z.string()),
  referenceSolutions: z.record(z.string(), z.string()),
});


type ProblemData = z.infer<typeof createProblemSchema>;

const validateProblemData = (data: ProblemData) => {
  return createProblemSchema.safeParse(data);
};

export { validateProblemData };
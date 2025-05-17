import { z } from "zod";

const submissionSchema = z.object({
  sourceCode: z.string().min(1, { message: "Code is required" }),
  language: z.string().min(1, { message: "Language is required" }),
  problemId: z.string().min(1, { message: "Problem ID is required" }),
  userId: z.string().min(1, { message: "User ID is required" }),
});

const submissionQuerySchema = z.object({
  problemId: z.string().min(1, { message: "Problem ID is required" }),
});

type Submission = z.infer<typeof submissionSchema>;
type SubmissionQuery = z.infer<typeof submissionQuerySchema>;

const validateSubmission = (submission: Submission) => {
  return submissionSchema.safeParse(submission);
};

const validateSubmissionQuery = (query: SubmissionQuery) => {
  return submissionQuerySchema.safeParse(query);
};

export { validateSubmission, validateSubmissionQuery };

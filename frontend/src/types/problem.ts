// src/types/problem.ts
import type { ProblemFormValues } from "../validations/problemValidations";

export type TestCase = {
  input: any;
  output: any;
  explanation?: string;
};

export type Example = {
  input: any;
  output: any;
  explanation?: string;
};

export type ProblemFormData = ProblemFormValues;

export type SampleProblemData = Omit<ProblemFormData, "tags" | "testCases"> & {
  tags: string[];
  testCases: TestCase[];
};

export type CodeSnippets = Record<string, string>;
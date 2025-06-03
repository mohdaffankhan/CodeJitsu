import type { ProblemFormValues } from "../validations/problemValidations";

export const getDefaultFormValues = (): ProblemFormValues => ({
  title: "",
  description: "",
  difficulty: "EASY",
  tags: [""],
  constraints: [""],
  hints: "",
  editorial: "",
  testCases: [{ input: "", output: "" }],
  examples: [{ input: "", output: "" }],
  codeSnippets: {
    javascript: "",
    python: "",
    java: "",
  },
  referenceSolutions: {
    javascript: "",
    python: "",
    java: "",
  },
});

export const stringifyJsonValue = (value: any): string => {
  try {
    return typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  } catch {
    return '';
  }
};

export const parseJsonValue = (value: string): any => {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};
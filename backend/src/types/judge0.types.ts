export type Judge0Submission = {
  source_code: string;
  language_id: number;
  stdin: string;
  expected_output: string;
};



export type Judge0Result = {
  token: string;
  stdout?: string;
  stderr?: string;
  compile_output?: string;
  message?: string;
  status: {
    id: number;
    description: string;
  };
  time?: string;
  memory?: number;
};

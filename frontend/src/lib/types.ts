export interface authUser {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: "ADMIN" | "USER";
  password: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlaylistFormData {
  title: string;
  description: string;
}

export interface PlaylistData {
  id: string;
  title: string;
  description: string;
  userId: string;
  problems: string[];
  createdAt: string;
  updatedAt: string;
}

export type PlaylistProblemItem = {
  id: string;
  playlistId?: string;
  problemId?: string;
  createdAt?: string;
  problem?: {
    id: string;
    title: string;
    difficulty?: string;
    tags?: string[];
  };
};

export type Playlist = {
  id: string;
  name?: string;
  title?: string;
  description?: string;
  userId?: string;
  problems?: PlaylistProblemItem[];
  createdAt?: string;
  updatedAt?: string;
};

export type SolvedByData = {
  id: string;
  userId: string;
  problemId: string;
  solvedAt: string;
};

export type Status = {
  id: number;
  description: string;
};

export type SubmissionsResult = {
  time: string;
  token: string;
  memory: string;
  status: Status;
  stderr: string | null;
  stdout: string | null;
  message: string | null;
  compile_output: string | null;
};

export type Submission = {
  id: string;
  problemId: string;
  userId: string;
  languageId: number;
  languageName: string;
  sourceCode: string;
  status: string;
  results: SubmissionsResult[];
  runtimeMs: number;
  memoryKb: number;
  submittedAt: string;
};

export type SubmitCode = {
  language: string;
  sourceCode: string;
};

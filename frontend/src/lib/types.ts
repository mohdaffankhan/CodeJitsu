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

export type SolvedByData = {
  id: string;
  userId: string;
  problemId: string;
  solvedAt: string;
};

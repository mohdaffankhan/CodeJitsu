import { axiosInstance } from "./axios";
import type {
  Language,
  PlaylistDetail,
  PlaylistSummary,
  ProblemDetail,
  ProblemListItem,
  RunResult,
  SqlDatabaseInfo,
  SqlJudgeResult,
  SqlProblem,
  SqlTrack,
  Submission,
  TutorUsageReport,
  UserStats,
} from "./types";

type Envelope<T> = { data: T; message: string };
const data = <T>(p: Promise<{ data: Envelope<T> }>) => p.then((r) => r.data.data);

/** Typed wrappers for every endpoint the UI uses. */
export const api = {
  problems: () => data<ProblemListItem[]>(axiosInstance.get("/problems/get-all-problems")),
  problem: (idOrSlug: string) => data<ProblemDetail>(axiosInstance.get(`/problems/get-problem/${idOrSlug}`)),
  deleteProblem: (id: string) => axiosInstance.delete(`/problems/delete-problem/${id}`),
  createProblem: (body: unknown) => data<{ id: string }>(axiosInstance.post("/problems/create-problem", body)),

  run: (problemId: string, body: { language: Language; sourceCode: string; inputs?: string[] }) =>
    data<RunResult>(axiosInstance.post(`/execute/run/${problemId}`, body)),
  submit: (problemId: string, body: { language: Language; sourceCode: string }) =>
    data<{ submission: Submission }>(axiosInstance.post(`/submissions/submit/${problemId}`, body)).then((d) => d.submission),
  submissionsFor: (problemId: string) => data<Submission[]>(axiosInstance.get(`/submissions/get-submissions/${problemId}`)),

  playlists: () => data<PlaylistSummary[]>(axiosInstance.get("/playlist/get-playlists")),
  playlist: (id: string) => data<PlaylistDetail>(axiosInstance.get(`/playlist/get-playlist/${id}`)),
  createPlaylist: (body: { title: string; description?: string }) =>
    data<{ id: string }>(axiosInstance.post("/playlist/create-playlist", body)),
  deletePlaylist: (id: string) => axiosInstance.delete(`/playlist/delete-playlist/${id}`),
  addToPlaylist: (id: string, problemIds: string[]) => axiosInstance.post(`/playlist/add-problem/${id}`, { problemIds }),
  removeFromPlaylist: (id: string, problemIds: string[]) =>
    axiosInstance.patch(`/playlist/remove-problem/${id}`, { problemIds }),

  sqlTrack: () => data<SqlTrack>(axiosInstance.get("/sql/track")),
  sqlProblem: (idOrSlug: string) => data<SqlProblem>(axiosInstance.get(`/sql/problems/${idOrSlug}`)),
  sqlSubmit: (problemId: string, sql: string) =>
    data<{ submission: Submission; result: SqlJudgeResult }>(axiosInstance.post(`/sql/submit/${problemId}`, { sql })),
  sqlDatabases: () => data<SqlDatabaseInfo[]>(axiosInstance.get("/sql/databases")),

  stats: () => data<UserStats>(axiosInstance.get("/stats/me")),
  tutorUsage: () => data<TutorUsageReport>(axiosInstance.get("/tutor/admin/usage")),
};

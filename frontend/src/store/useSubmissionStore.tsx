import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import toast from "react-hot-toast";
import type { Submission, SubmitCode } from "../lib/types.js";

type SubmissionStore = {
  isLoading: boolean;
  submissions: Submission[];
  submission: Submission[] | null;
  submissionCount: number | null;

  submitCode: (problemId: string, data: SubmitCode) => Promise<void>;
  getAllSubmissions: () => Promise<void>;
  getSubmissionForProblem: (problemId: string) => Promise<void>;
  getSubmissionCountForProblem: (problemId: string) => Promise<void>;
};

export const useSubmissionStore = create<SubmissionStore>((set) => ({
  isLoading: false,
  submissions: [],
  submission: null,
  submissionCount: null,

  submitCode: async (problemId, data) => {
    try {
      set({ isLoading: true });
      const res = await axiosInstance.post(`/submissions/submit/${problemId}`, data);
      // Normalize API response (backend wraps payload in `data`)
      const payload = res.data?.data ?? res.data;
      // If backend returned the created submission, prepend it to the list and store it
      const created = payload?.submission ?? payload?.submissions ?? null;
      set((state) => ({
        submissions: created
          ? [
              ...(Array.isArray(created) ? created : [created]),
              ...(Array.isArray(state.submissions) ? state.submissions : []),
            ]
          : state.submissions,
        submission: created ? (Array.isArray(created) ? created : [created]) : state.submission,
      }));
      toast.success(res.data?.message ?? "Submission recorded");
    } catch (error) {
      console.log("Error submitting code", error);
      toast.error("Error submitting code");
    } finally {
      set({ isLoading: false });
    }
  },

  getAllSubmissions: async () => {
    try {
      set({ isLoading: true });
      const res = await axiosInstance.get("/submissions/get-submissions");
      const payload = res.data?.data ?? res.data;
      const list = payload?.submissions ?? payload ?? [];
      set({ submissions: Array.isArray(list) ? list : [list] });
      toast.success(res.data?.message ?? "Submissions fetched");
    } catch (error) {
      console.log("Error getting all submissions", error);
      toast.error("Error getting all submissions");
    } finally {
      set({ isLoading: false });
    }
  },

  getSubmissionForProblem: async (problemId) => {
    try {
      set({ isLoading: true });
      const res = await axiosInstance.get(`/submissions/get-submissions/${problemId}`);
      const payload = res.data?.data ?? res.data;
      const list = payload?.submissions ?? payload ?? [];
      const normalized = Array.isArray(list) ? list : [list];
      // Store under both names for compatibility with existing code.
      set({ submissions: normalized, submission: normalized });
    } catch (error) {
      console.log("Error getting submissions for problem", error);
      toast.error("Error getting submissions for problem");
    } finally {
      set({ isLoading: false });
    }
  },

  getSubmissionCountForProblem: async (problemId) => {
    try {
      const res = await axiosInstance.get(`/submissions/get-submissions-count/${problemId}`);
      const payload = res.data?.data ?? res.data;
      set({ submissionCount: payload?.submissions ?? payload?.count ?? null });
    } catch (error) {
      console.log("Error getting submission count for problem", error);
      toast.error("Error getting submission count for problem");
    }
  },
}));

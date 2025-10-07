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
      toast.success(res.data.message);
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
      set({ submissions: res.data.submissions });
      toast.success(res.data.message);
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
      // API may return results under `data` or `submissions`.
      const list = res.data.data ?? res.data.submissions ?? [];
      // Store under both names for compatibility with existing code.
      set({ submissions: list, submission: list });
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
      set({ submissionCount: res.data.count });
    } catch (error) {
      console.log("Error getting submission count for problem", error);
      toast.error("Error getting submission count for problem");
    }
  },
}));

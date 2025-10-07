import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import toast from "react-hot-toast";
import type { SubmitCode } from "../lib/types.js";
import type { Judge0Result } from "../components/Submission.js";

type ExecutionStore = {
  isExecuting: boolean;
  submission: Judge0Result[] | null;
  submissionMeta?: any | null;
  executeCode: (problemId: string, data: SubmitCode) => Promise<void>;
};

export const useExecutionStore = create<ExecutionStore>((set) => ({
  isExecuting: false,
  submission: null,
  submissionMeta: null,

  executeCode: async (problemId, data) => {
    try {
      set({ isExecuting: true });
      const res = await axiosInstance.post(`/execute/run/${problemId}`, data);
      // Normalize possible response shapes:
      // - res.data.data -> may be array of judge0 results
      // - res.data.data.results -> nested
      // - res.data.submission -> object with .results
      // - res.data.results -> array
      const payload = res.data?.data ?? res.data;
      let results: any[] | null = null;
      if (Array.isArray(payload)) {
        results = payload;
      } else if (payload?.results && Array.isArray(payload.results)) {
        results = payload.results;
      } else if (res.data?.submission?.results && Array.isArray(res.data.submission.results)) {
        results = res.data.submission.results;
      } else if (res.data?.results && Array.isArray(res.data.results)) {
        results = res.data.results;
      } else if (res.data?.submission && Array.isArray(res.data.submission)) {
        results = res.data.submission;
      }

      // Also keep the raw submission object when available
      const submissionMeta = res.data?.data?.submission ?? res.data?.submission ?? res.data?.data ?? null;
      set({ submission: results ?? null, submissionMeta });
      toast.success(res.data.message);
    } catch (error) {
      console.log("Error executing code", error);
      toast.error("Error executing code");
    } finally {
      set({ isExecuting: false });
    }
  },
}));

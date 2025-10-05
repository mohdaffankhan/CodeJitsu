import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import toast from "react-hot-toast";
import type { Submission, SubmitCode } from "../lib/types.js";

type ExecutionStore = {
    isExecuting: boolean;
    submission: Submission[] | null;
    executeCode: (problemId: string, data: SubmitCode) => Promise<void>;
};

export const useExecutionStore = create<ExecutionStore>((set) => ({
  isExecuting: false,
  submission: null,

  executeCode: async (problemId, data) => {
    try {
      set({ isExecuting: true });
      const res = await axiosInstance.post(`/execute/run/${problemId}`, data);
      set({ submission: res.data.submission });
      toast.success(res.data.message);
    } catch (error) {
      console.log("Error executing code", error);
      toast.error("Error executing code");
    } finally {
      set({ isExecuting: false });
    }
  },
}));

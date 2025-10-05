import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import type { ProblemData } from "../validations/problem.validation";

type ProblemStore = {
    problems: ProblemData[];
    problem: ProblemData | null;
    solvedProblems: ProblemData[];
    isProblemsLoading: boolean;
    isProblemLoading: boolean;
    isSolvedProblemsLoading: boolean;
    getAllProblems: () => Promise<void>;
    getProblemById: (id: string) => Promise<void>;
    getSolvedProblems: () => Promise<void>;
}

export const useProblemStore = create<ProblemStore>((set) => ({
  problems: [],
  problem: null,
  solvedProblems: [],
  isProblemsLoading: false,
  isProblemLoading: false,
  isSolvedProblemsLoading: false,

  getAllProblems: async () => {
    set({ isProblemsLoading: true });
    try {
      const res = await axiosInstance.get("/problems/get-all-problems");
      set({ problems: res.data.data });
      toast.success(res.data.message);
    } catch (error) {
      console.log("❌ Error getting all problems", error);
      toast.error("Error getting all problems");
    } finally {
      set({ isProblemsLoading: false });
    }
  },

  getProblemById: async (id: string) => {
    set({ isProblemLoading: true });
    try {
      const res = await axiosInstance.get(`/problems/get-problem/${id}`);
      set({ problem: res.data.data });
      toast.success(res.data.message);
    } catch (error) {
      console.log("❌ Error getting problem by id", error);
      toast.error("Error getting problem by id");
    } finally {
      set({ isProblemLoading: false });
    }
  },

  getSolvedProblems: async () => {
    set({ isSolvedProblemsLoading: true });
    try {
      const res = await axiosInstance.get("/problems/get-solved-problem");
      set({ solvedProblems: res.data.data });
      toast.success(res.data.message);
    } catch (error) {
      console.log("❌ Error getting solved problems", error);
      toast.error("Error getting solved problems");
    } finally {
      set({ isSolvedProblemsLoading: false });
    }
  },
}));

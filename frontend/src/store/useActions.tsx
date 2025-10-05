import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";

type Actions = {
    isDeletingProblem: boolean;
    onDeleteProblem: (id:string) => Promise<void>;
}

export const useActions = create<Actions>((set) => ({
    isDeletingProblem: false,
    onDeleteProblem: async (id:string) => {
        try {
            set({ isDeletingProblem: true });
            const res = await axiosInstance.delete(`/problems/delete-problem/${id}`);
            toast.success(res.data.message);
        } catch (error) {
            console.log("Error deleting problem", error);
            toast.error("Error deleting problem");
        }
        finally{
            set({ isDeletingProblem: false });
        }
    }
}));
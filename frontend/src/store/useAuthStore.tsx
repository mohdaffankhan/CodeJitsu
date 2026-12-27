import { create } from "zustand";
import toast from "react-hot-toast";
import { apiErrorMessage, axiosInstance } from "../lib/axios";
import type { LoginData, RegisterData } from "../validations/user.validation";
import type { AuthUser } from "../lib/types";

type AuthStore = {
  authUser: AuthUser | null;
  isRegistering: boolean;
  isLoggingIn: boolean;
  isCheckingAuth: boolean;
  checkAuth: () => Promise<void>;
  registerUser: (data: RegisterData) => Promise<boolean>;
  login: (data: LoginData) => Promise<boolean>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthStore>((set) => ({
  authUser: null,
  isRegistering: false,
  isLoggingIn: false,
  isCheckingAuth: true, // true until the first /auth/check resolves, so deep links are not redirected

  checkAuth: async () => {
    try {
      const res = await axiosInstance.get("/auth/check");
      set({ authUser: res.data.user });
    } catch {
      set({ authUser: null });
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  registerUser: async (data) => {
    set({ isRegistering: true });
    try {
      const res = await axiosInstance.post("/auth/register", data);
      set({ authUser: res.data.data.user });
      toast.success("Welcome to the dojo");
      return true;
    } catch (error) {
      toast.error(apiErrorMessage(error, "Could not create your account"));
      return false;
    } finally {
      set({ isRegistering: false });
    }
  },

  login: async (data) => {
    set({ isLoggingIn: true });
    try {
      const res = await axiosInstance.post("/auth/login", data);
      set({ authUser: res.data.data.user });
      return true;
    } catch (error) {
      toast.error(apiErrorMessage(error, "Could not sign you in"));
      return false;
    } finally {
      set({ isLoggingIn: false });
    }
  },

  logout: async () => {
    try {
      await axiosInstance.post("/auth/logout");
    } finally {
      set({ authUser: null });
    }
  },
}));

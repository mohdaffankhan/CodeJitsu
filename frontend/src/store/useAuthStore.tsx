import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import type { LoginData, RegisterData } from "../validations/user.validation";
import toast from "react-hot-toast";
import type { authUser } from "../lib/types";

type AuthStore = {
    authUser: authUser | null;
    isRegistering: boolean;
    isLoggingIn: boolean;
    isCheckingAuth: boolean;
    isLoggingOut: boolean;
    checkAuth: () => Promise<void>;
    registerUser: (data: RegisterData) => Promise<void>;
    login: (data: LoginData) => Promise<void>;
    logout: () => void;
};

export const useAuthStore = create<AuthStore>((set) => ({
  authUser: null,
  isRegistering: false,
  isLoggingIn: false,
  isCheckingAuth: false,
  isLoggingOut: false,

  checkAuth: async () => {
    set({ isCheckingAuth: true });
    try {
      const res = await axiosInstance.get("/auth/check");
      console.log("✅ Auth checked", res.data);
      set({ authUser: res.data.user });
    } catch (error) {
      console.log("❌ Error checking auth", error);
      set({ authUser: null });
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  registerUser: async (data: RegisterData) => {
    set({ isRegistering: true });
    try {
      const res = await axiosInstance.post("/auth/register", data);
      console.log("✅ User registered", res.data);
      set({ authUser: res.data.data.user });
      toast.success(res.data.message);
    } catch (error) {
      set({ authUser: null });
      console.log("❌ Error registering user", error);
      toast.error("Error registering user");
    } finally {
      set({ isRegistering: false });
    }
  },

  login: async (data: LoginData) => {
    set({ isLoggingIn: true });
    try {
      const res = await axiosInstance.post("/auth/login", data);
      console.log("✅ User logged in", res.data);
      console.log("✅ logged in user message", res.data.message);
      set({ authUser: res.data.data.user });
      toast.success(res.data.message);
    } catch (error) {
      set({ authUser: null });
      console.log("❌ Error logging in user", error);
      toast.error("Error logging in user");
    } finally {
      set({ isLoggingIn: false });
    }
  },

  logout: () => {
    set({ isLoggingOut: true });
    try {
      axiosInstance.post("/auth/logout");
      set({ authUser: null });
      console.log("✅ User logged out");
      toast.success("User logged out");
    } catch (error) {
      console.log("❌ Error logging out user", error);
      toast.error("Error logging out user");
    } finally {
      set({ isLoggingOut: false });
    }
  },
}));

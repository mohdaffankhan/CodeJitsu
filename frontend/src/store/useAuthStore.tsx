import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import { toast } from "react-hot-toast";
import type { signInData, signUpData } from "@/validations/userValidations";
type AuthState = {
  authUser: any;
  isSigningUp: boolean; 
  isLoggingIn: boolean;
  isCheckingAuth: boolean;

  signup: (data: signUpData) => Promise<void>;
  login: (data: signInData) => Promise<void>;
  signout: () => Promise<void>;
  checkAuth: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  authUser: null,
  isSigningUp: false,
  isLoggingIn: false,
  isCheckingAuth: false,

  checkAuth: async() => {
      set({isCheckingAuth: true});

      try {
          const res = await axiosInstance.get("/auth/check");
        console.log("✅ checkAuth response:", res.data);
        set({ authUser: res.data.user });
      } catch (error) {
          console.log("❌ Error checking auth:", error);
        set({ authUser: null });
      }finally{
          set({isCheckingAuth: false});
      }
  },

  signup: async (data : signUpData) => {
    set({ isSigningUp: true });
    try {
      const res = await axiosInstance.post("/auth/register", data);
      set({ authUser: res.data.user });
      console.log("✅ Signup successful", res.data);
      await get().checkAuth();
      toast.success("Signup successful");
    } catch (error) {
      console.log("❌ Error signing up:", error);
      toast.error("Error signing up");
    } finally {
      set({ isSigningUp: false });
    }
  },

  login: async (data: signInData) => {
    set({ isLoggingIn: true });
    try {
      const res = await axiosInstance.post("/auth/login", data);
      set({ authUser: res.data.user });
      console.log("✅ Login successful", res.data);
      await get().checkAuth();
      toast.success("Login successful");
    } catch (error) {
      console.log("❌ Error logging in", error);
      toast.error("Error logging in");
    }finally{
        set({isLoggingIn: false});
    }
  },

  signout:async()=>{
        try {
            await axiosInstance.post("/auth/logout");
            set({authUser:null});
           
            toast.success("Logout successful");
        } catch (error) {
            console.log("❌ Error logging out",error);
            toast.error("Error logging out");
        }
    }
}));

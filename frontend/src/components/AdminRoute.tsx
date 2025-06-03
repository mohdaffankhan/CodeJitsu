import { useAuthStore } from "@/store/useAuthStore";
import { Loader } from "lucide-react";
import { Navigate, Outlet } from "react-router-dom";

function AdminRoute() {
  const { authUser, isCheckingAuth } = useAuthStore();
  
  if (isCheckingAuth)
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="animate-spin size-10" />
      </div>
    );
  if (!authUser || authUser?.role !== "ADMIN") return <Navigate to="/" />;

  return <Outlet />;
}

export default AdminRoute;

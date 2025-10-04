import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { Loader } from "lucide-react";

function AdminRoute() {
  const { authUser, isCheckingAuth } = useAuthStore();

  return (
    <>
      {isCheckingAuth ? (
        <div className="flex items-center justify-center h-screen">
          <Loader className="size-10 animate-spin" />
        </div>
      ) : authUser?.role === "ADMIN" ? (
        <Outlet />
      ) : (
        <Navigate to="/" />
      )}
    </>
  );
}

export default AdminRoute;

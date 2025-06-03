import { Navigate, Route, Routes } from "react-router-dom";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import { Toaster } from "react-hot-toast";
import HomeLayout from "./layout/HomeLayout";
import { useAuthStore } from "./store/useAuthStore";
import { useEffect } from "react";
import { Loader } from "lucide-react";
import HomePage from "./pages/HomePage";
import AdminRoute from "./components/AdminRoute";
import AddProblem from "./pages/AddProblem";

function App() {
  const { authUser, isCheckingAuth, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isCheckingAuth && !authUser)
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="size-10 animate-spin" />
      </div>
    );
  return (
    <>
      <Toaster />
      <Routes>
        <Route path="/" element={<HomeLayout />}>
          <Route
            index
            element={authUser ? <HomePage /> : <Navigate to="/signin" />}
          />
        </Route>
        <Route
          path="/signin"
          element={!authUser ? <SignInPage /> : <Navigate to="/" />}
        />
        <Route
          path="/signup"
          element={!authUser ? <SignUpPage /> : <Navigate to="/" />}
        />
        <Route element={<AdminRoute />}>
          <Route path="/add-problem" element={ authUser ? <AddProblem /> : <Navigate to="/" />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;

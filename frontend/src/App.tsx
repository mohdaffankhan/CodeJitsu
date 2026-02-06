import { Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./store/useAuthStore";
import { useEffect } from "react";
import { Loader } from "lucide-react";
import Layout from "./Layout";
import AdminRoute from "./layouts/AdminRoute";
import AddProblem from "./pages/AddProblem";
import ProblemPage from "./pages/ProblemPage";
import Profile from "./pages/Profile";

function App() {
  const { authUser, checkAuth, isCheckingAuth } = useAuthStore();
  console.log(authUser);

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
        <Route path="/login" element={!authUser ? <LoginPage /> : <Navigate to="/" />} />
        <Route path="/register" element={!authUser ? <RegisterPage /> : <Navigate to="/" />} />
        // Protected Routes
        <Route path="/" element={authUser ? <Layout /> : <Navigate to="/login" />}>
          <Route index element={<HomePage />} />
        </Route>
        <Route path="/problem/:id" element={authUser ? <ProblemPage /> : <Navigate to="/login" />} />
        <Route path="/profile" element={authUser ? <Profile /> : <Navigate to="/login" />} />
        // Admin Routes
        <Route element={<AdminRoute />}>
          <Route path="/add-problem" element={authUser ? <AddProblem /> : <Navigate to="/login" />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;

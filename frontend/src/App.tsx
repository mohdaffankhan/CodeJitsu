import { Navigate, Route, Routes } from "react-router-dom";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import { Toaster } from "react-hot-toast";
import HomeLayout from "./layout/HomeLayout";

function App() {
  const authUser = null;
  return (
    <>
    <Toaster/>
    <Routes>
      <Route path="/" element={ authUser? <HomeLayout /> : <Navigate to="/signin" />} />
      <Route
        path="/signup"
        element={!authUser ? <SignUpPage /> : <Navigate to="/" />}
      />
      <Route
        path="/signin"
        element={!authUser ? <SignInPage /> : <Navigate to="/" />}
      />
    </Routes>
    </>
  );
}

export default App;

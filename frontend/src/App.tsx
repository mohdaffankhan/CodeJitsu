import { lazy, Suspense, useEffect } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./store/useAuthStore";
import AppShell from "./components/layout/AppShell";
import { LogoMark, PageLoader } from "./components/ui";
import Landing from "./pages/Landing";
import { LoginPage, RegisterPage } from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Problems from "./pages/Problems";
import Playlists from "./pages/Playlists";
import PlaylistPage from "./pages/PlaylistPage";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

// The editor bundle (Monaco, markdown) only loads when a problem is opened.
const Workspace = lazy(() => import("./pages/Workspace"));
const NewProblem = lazy(() => import("./pages/admin/NewProblem"));
const TutorUsage = lazy(() => import("./pages/admin/TutorUsage"));
// SQL lab: the hub is light; the workspace and playground pull in Monaco and PGlite.
const SqlHub = lazy(() => import("./pages/sql/SqlHub"));
const SqlWorkspace = lazy(() => import("./pages/sql/SqlWorkspace"));
const SqlPlayground = lazy(() => import("./pages/sql/SqlPlayground"));

function RequireAuth() {
  const authUser = useAuthStore((s) => s.authUser);
  const location = useLocation();
  if (!authUser) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

function RequireAdmin() {
  const role = useAuthStore((s) => s.authUser?.role);
  return role === "ADMIN" ? <Outlet /> : <Navigate to="/" replace />;
}

function GuestOnly() {
  const authUser = useAuthStore((s) => s.authUser);
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  return authUser ? <Navigate to={from ?? "/"} replace /> : <Outlet />;
}

export default function App() {
  const { authUser, checkAuth, isCheckingAuth } = useAuthStore();

  useEffect(() => {
    void checkAuth();
  }, [checkAuth]);

  if (isCheckingAuth) {
    return (
      <div className="grid h-screen place-items-center">
        <LogoMark className="h-10 w-10 animate-pulse" />
      </div>
    );
  }

  return (
    <>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: { background: "var(--color-ink-800)", color: "var(--color-ink-100)", border: "1px solid var(--color-ink-600)", fontSize: 14 },
          success: { iconTheme: { primary: "var(--color-easy)", secondary: "var(--color-ink-900)" } },
          error: { iconTheme: { primary: "var(--color-hard)", secondary: "var(--color-ink-900)" } },
        }}
      />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<GuestOnly />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {!authUser && <Route path="/" element={<Landing />} />}

          <Route element={<RequireAuth />}>
            <Route element={<AppShell />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/problems" element={<Problems />} />
              <Route path="/playlists" element={<Playlists />} />
              <Route path="/playlists/:id" element={<PlaylistPage />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/sql" element={<SqlHub />} />
              <Route element={<RequireAdmin />}>
                <Route path="/admin/problems/new" element={<NewProblem />} />
                <Route path="/admin/tutor" element={<TutorUsage />} />
              </Route>
            </Route>
            <Route path="/problems/:idOrSlug" element={<Workspace />} />
            <Route path="/problem/:idOrSlug" element={<Workspace />} />
            <Route path="/sql/playground" element={<SqlPlayground />} />
            <Route path="/sql/:idOrSlug" element={<SqlWorkspace />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}

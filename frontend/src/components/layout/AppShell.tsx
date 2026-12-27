import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { BarChart3, ChevronDown, LayoutDashboard, ListChecks, LogOut, Plus, Shield, Sparkles, User, Database } from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";
import { Avatar, Logo } from "../ui";
import { cn } from "../../lib/cn";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/problems", label: "Problems", icon: ListChecks },
  { to: "/sql", label: "SQL Lab", icon: Database, end: true },
  { to: "/playlists", label: "Playlists", icon: Sparkles },
];

export function UserMenu() {
  const { authUser, logout } = useAuthStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (!authUser) return null;
  const isAdmin = authUser.role === "ADMIN";
  const item = "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-ink-200 hover:bg-ink-750 hover:text-ink-100";

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 hover:bg-ink-800" aria-haspopup="menu" aria-expanded={open}>
        <Avatar name={authUser.name ?? authUser.email} className="h-7 w-7 text-[11px]" />
        <ChevronDown className="h-3.5 w-3.5 text-ink-400" />
      </button>
      {open && (
        <div role="menu" className="card absolute right-0 z-40 mt-2 w-60 animate-rise p-1.5 shadow-2xl shadow-black/40">
          <div className="px-2.5 pt-1.5 pb-2.5">
            <p className="truncate text-sm font-medium">{authUser.name ?? "Learner"}</p>
            <p className="truncate text-xs text-ink-400">{authUser.email}</p>
          </div>
          <div className="divider mb-1" />
          <Link to="/profile" className={item} onClick={() => setOpen(false)}><User className="h-4 w-4" /> Profile</Link>
          {isAdmin && (
            <>
              <Link to="/admin/problems/new" className={item} onClick={() => setOpen(false)}><Plus className="h-4 w-4" /> New problem</Link>
              <Link to="/admin/tutor" className={item} onClick={() => setOpen(false)}><BarChart3 className="h-4 w-4" /> Tutor usage</Link>
            </>
          )}
          <div className="divider my-1" />
          <button className={item} onClick={async () => { await logout(); navigate("/"); }}>
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export function TopNav({ className, children }: { className?: string; children?: React.ReactNode }) {
  const isAdmin = useAuthStore((s) => s.authUser?.role === "ADMIN");
  return (
    <header className={cn("sticky top-0 z-30 border-b border-ink-700/60 bg-ink-900/80 backdrop-blur-xl", className)}>
      <div className="mx-auto flex h-14 max-w-7xl items-center px-4 sm:px-6">
        <Link to="/" aria-label="CodeJitsu home" className="-ml-1 flex h-14 items-center pr-8 pl-1">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn("inline-flex h-8 items-center gap-2 rounded-md px-3 text-sm transition-colors",
                  isActive ? "bg-ink-800 text-ink-100" : "text-ink-400 hover:text-ink-100")
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink to="/admin/tutor" className={({ isActive }) => cn("inline-flex h-8 items-center gap-2 rounded-md px-3 text-sm", isActive ? "bg-ink-800 text-ink-100" : "text-ink-400 hover:text-ink-100")}>
              <Shield className="h-4 w-4" /> Admin
            </NavLink>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {children}
          <UserMenu />
        </div>
      </div>
      <nav className="flex items-center gap-1 overflow-x-auto px-3 pb-2 md:hidden">
        {NAV.map(({ to, label, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => cn("rounded-md px-3 py-1.5 text-sm", isActive ? "bg-ink-800 text-ink-100" : "text-ink-400")}>
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

export default function AppShell() {
  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}

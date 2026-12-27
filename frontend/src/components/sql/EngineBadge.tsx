import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { cn } from "../../lib/cn";
import { sqlEngine, type EngineStatus } from "../../lib/sql/client";

/** Tiny status pill for the in-browser Postgres. */
export function EngineBadge({ className }: { className?: string }) {
  const [status, setStatus] = useState<EngineStatus>(sqlEngine.status);
  useEffect(
    () =>
      sqlEngine.subscribe((s, event) => {
        setStatus(s);
        if (event === "reset") toast("The query was stopped and the in-browser database restarted.", { icon: "⏱️" });
      }),
    []
  );
  const label =
    status === "ready" ? `in your browser${sqlEngine.bootMs ? ` · booted in ${(sqlEngine.bootMs / 1000).toFixed(1)} s` : ""}` : status === "error" ? "failed to start" : "starting…";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1",
        status === "ready" ? "text-easy ring-easy/30" : status === "error" ? "text-hard ring-hard/30" : "text-medium ring-medium/30",
        className
      )}
      title="Run executes on a real PostgreSQL (PGlite) compiled to WebAssembly, inside a Web Worker in this tab."
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", status === "ready" ? "bg-easy" : status === "error" ? "bg-hard" : "animate-pulse bg-medium")} />
      {label}
    </span>
  );
}

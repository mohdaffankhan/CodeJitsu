import type { Difficulty, Language, Verdict } from "./types";

export const DIFFICULTY_LABEL: Record<Difficulty, string> = { EASY: "Easy", MEDIUM: "Medium", HARD: "Hard" };

export const VERDICT_LABEL: Record<Verdict, string> = {
  ACCEPTED: "Accepted",
  WRONG_ANSWER: "Wrong Answer",
  RUNTIME_ERROR: "Runtime Error",
  COMPILE_ERROR: "Compile Error",
  TIME_LIMIT_EXCEEDED: "Time Limit Exceeded",
};

export const LANGUAGES: { id: Language; label: string; monaco: string }[] = [
  { id: "PYTHON", label: "Python 3", monaco: "python" },
  { id: "JAVASCRIPT", label: "JavaScript", monaco: "javascript" },
  { id: "JAVA", label: "Java", monaco: "java" },
  { id: "CPP", label: "C++", monaco: "cpp" },
];
export const languageLabel = (id: string) => LANGUAGES.find((l) => l.id === id)?.label ?? id;

/** Where a problem opens: SQL problems live in the SQL lab. */
export const problemPath = (p: { id: string; slug?: string | null; kind?: string }) =>
  p.kind === "SQL" ? `/sql/${p.slug ?? p.id}` : `/problems/${p.slug ?? p.id}`;

export const titleCase = (tag: string) => tag.split("-").map((w) => w[0]?.toUpperCase() + w.slice(1)).join(" ");

export function timeAgo(iso: string): string {
  const s = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

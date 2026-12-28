import { create } from "zustand";
import { api } from "../lib/api";
import { apiErrorMessage } from "../lib/axios";
import type { Language, ProblemDetail, RunResult, Submission } from "../lib/types";

export type ConsoleCase = { id: string; input: string; custom: boolean };
export type ConsoleResult =
  | { kind: "run"; result: RunResult; cases: ConsoleCase[] }
  | { kind: "submit"; submission: Submission }
  | { kind: "error"; message: string };

const LANG_KEY = "cj:language";
const codeKey = (problemId: string, lang: Language) => `cj:code:${problemId}:${lang}`;
const newId = () => Math.random().toString(36).slice(2, 9);

type Workspace = {
  problem: ProblemDetail | null;
  language: Language;
  code: string;
  cases: ConsoleCase[];
  activeCase: number;
  consoleTab: "cases" | "result";
  result: ConsoleResult | null;
  running: boolean;
  submitting: boolean;
  submissionsVersion: number;

  init: (problem: ProblemDetail) => void;
  setLanguage: (lang: Language) => void;
  setCode: (code: string) => void;
  resetCode: () => void;
  setCaseInput: (index: number, input: string) => void;
  addCase: () => void;
  removeCase: (index: number) => void;
  setActiveCase: (i: number) => void;
  setConsoleTab: (tab: "cases" | "result") => void;
  run: () => Promise<void>;
  submit: () => Promise<Submission | null>;
};

function starter(problem: ProblemDetail, lang: Language) {
  return problem.codeSnippets[lang] ?? "";
}

function loadCode(problem: ProblemDetail, lang: Language) {
  return localStorage.getItem(codeKey(problem.id, lang)) ?? starter(problem, lang);
}

export const useWorkspace = create<Workspace>((set, get) => ({
  problem: null,
  language: (localStorage.getItem(LANG_KEY) as Language | null) ?? "PYTHON",
  code: "",
  cases: [],
  activeCase: 0,
  consoleTab: "cases",
  result: null,
  running: false,
  submitting: false,
  submissionsVersion: 0,

  init: (problem) => {
    const available = Object.keys(problem.codeSnippets) as Language[];
    const preferred = get().language;
    const language = available.includes(preferred) ? preferred : available[0] ?? "PYTHON";
    set({
      problem,
      language,
      code: loadCode(problem, language),
      cases: problem.testCases.filter((t) => t.isSample).map((t) => ({ id: newId(), input: t.input, custom: false })),
      activeCase: 0,
      consoleTab: "cases",
      result: null,
    });
  },

  setLanguage: (language) => {
    const { problem } = get();
    localStorage.setItem(LANG_KEY, language);
    set({ language, code: problem ? loadCode(problem, language) : "" });
  },

  setCode: (code) => {
    const { problem, language } = get();
    if (problem) localStorage.setItem(codeKey(problem.id, language), code);
    set({ code });
  },

  resetCode: () => {
    const { problem, language } = get();
    if (!problem) return;
    localStorage.removeItem(codeKey(problem.id, language));
    set({ code: starter(problem, language) });
  },

  setCaseInput: (index, input) => set((s) => ({ cases: s.cases.map((c, i) => (i === index ? { ...c, input } : c)) })),
  addCase: () =>
    set((s) => {
      if (s.cases.length >= 6) return s;
      const base = s.cases[s.activeCase] ?? s.cases[0];
      return { cases: [...s.cases, { id: newId(), input: base?.input ?? "", custom: true }], activeCase: s.cases.length };
    }),
  removeCase: (index) =>
    set((s) => ({ cases: s.cases.filter((_, i) => i !== index), activeCase: Math.max(0, Math.min(s.activeCase, s.cases.length - 2)) })),
  setActiveCase: (activeCase) => set({ activeCase }),
  setConsoleTab: (consoleTab) => set({ consoleTab }),

  run: async () => {
    const { problem, language, code, cases, running, submitting } = get();
    if (!problem || running || submitting) return;
    set({ running: true, consoleTab: "result" });
    const snapshot = cases.map((c) => ({ ...c }));
    try {
      // Catalog problems always send the console cases, so edited and custom inputs are judged too.
      const inputs = problem.signature ? snapshot.map((c) => c.input) : undefined;
      const result = await api.run(problem.id, { language, sourceCode: code, inputs });
      set({ result: { kind: "run", result, cases: snapshot } });
    } catch (err) {
      set({ result: { kind: "error", message: apiErrorMessage(err, "Could not run your code") } });
    } finally {
      set({ running: false });
    }
  },

  submit: async () => {
    const { problem, language, code, running, submitting } = get();
    if (!problem || running || submitting) return null;
    set({ submitting: true, consoleTab: "result" });
    try {
      const submission = await api.submit(problem.id, { language, sourceCode: code });
      set((s) => ({ result: { kind: "submit", submission }, submissionsVersion: s.submissionsVersion + 1 }));
      return submission;
    } catch (err) {
      set({ result: { kind: "error", message: apiErrorMessage(err, "Could not submit your code") } });
      return null;
    } finally {
      set({ submitting: false });
    }
  },
}));

import { useEffect, useState } from "react";
import type Editor from "@monaco-editor/react";

export function useIsWide() {
  const [wide, setWide] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

export const defineTheme: Parameters<typeof Editor>[0]["beforeMount"] = (monaco) => {
  monaco.editor.defineTheme("codejitsu", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "6b7482", fontStyle: "italic" },
      { token: "keyword", foreground: "ff8a5c" },
      { token: "string", foreground: "9ece6a" },
      { token: "number", foreground: "f5b83d" },
      { token: "type", foreground: "7dcfff" },
    ],
    colors: {
      "editor.background": "#101318",
      "editor.lineHighlightBackground": "#151920",
      "editorLineNumber.foreground": "#4a5361",
      "editorLineNumber.activeForeground": "#c5cad2",
      "editorCursor.foreground": "#ff6b35",
      "editor.selectionBackground": "#ff6b3533",
      "editorIndentGuide.background1": "#1f242c",
      "editorGutter.background": "#101318",
    },
  });
};

/** Editor options shared by the code and SQL workspaces. */
export const EDITOR_OPTIONS = {
  fontFamily: "'JetBrains Mono Variable', ui-monospace, monospace",
  fontSize: 13.5,
  lineHeight: 21,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  smoothScrolling: true,
  cursorSmoothCaretAnimation: "on" as const,
  padding: { top: 12 },
  tabSize: 4,
  automaticLayout: true,
  renderLineHighlight: "all" as const,
  bracketPairColorization: { enabled: true },
  scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
};

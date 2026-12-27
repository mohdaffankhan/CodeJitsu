import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Editor, { type OnMount } from "@monaco-editor/react";
import { Group, Panel, Separator, useDefaultLayout } from "react-resizable-panels";
import toast from "react-hot-toast";
import { BookmarkPlus, Bot, ChevronLeft, ChevronRight, CloudUpload, FileText, History, ListChecks, Lock, Play, RotateCcw, ScrollText } from "lucide-react";
import { api } from "../lib/api";
import { useAsync } from "../lib/useAsync";
import { LANGUAGES, problemPath } from "../lib/format";
import type { Language } from "../lib/types";
import { useWorkspace } from "../store/useWorkspaceStore";
import { useTutorStore } from "../store/useTutorStore";
import { UserMenu } from "../components/layout/AppShell";
import { ErrorState, LogoMark, PageLoader, Spinner, Tabs } from "../components/ui";
import { DescriptionPanel, EditorialPanel } from "../components/workspace/ProblemPanels";
import { ConsolePanel } from "../components/workspace/ConsolePanel";
import { SubmissionsPanel } from "../components/workspace/SubmissionsPanel";
import { TutorPanel } from "../components/workspace/TutorPanel";
import { AddToPlaylistModal } from "../components/playlists/AddToPlaylist";
import { cn } from "../lib/cn";

type LeftTab = "description" | "editorial" | "submissions";
const isMac = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);
const MOD = isMac ? "⌘" : "Ctrl";

function useIsWide() {
  const [wide, setWide] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

const defineTheme: Parameters<typeof Editor>[0]["beforeMount"] = (monaco) => {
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

export default function Workspace() {
  const { idOrSlug = "" } = useParams();
  const navigate = useNavigate();
  const wide = useIsWide();
  const { data: loaded, error, loading, reload } = useAsync(() => api.problem(idOrSlug), [idOrSlug]);
  const ws = useWorkspace();
  const [leftTab, setLeftTab] = useState<LeftTab>("description");
  const [tutorOpen, setTutorOpen] = useState(() => localStorage.getItem("cj:tutor-open") === "1");
  const [saveOpen, setSaveOpen] = useState(false);
  const codeRef = useRef("");
  codeRef.current = ws.code;

  useEffect(() => {
    if (loaded) {
      ws.init(loaded);
      setLeftTab("description");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  useEffect(() => localStorage.setItem("cj:tutor-open", tutorOpen ? "1" : "0"), [tutorOpen]);

  const submit = useCallback(async () => {
    const sub = await useWorkspace.getState().submit();
    if (!sub) return;
    if (sub.status === "ACCEPTED") toast.success("Accepted! Problem solved.");
    // Progress (solved, editorial lock, failure count) and tutor depth depend on submissions.
    const fresh = await api.problem(useWorkspace.getState().problem!.id).catch(() => null);
    if (fresh) useWorkspace.setState({ problem: fresh });
    void useTutorStore.getState().refreshStatus();
  }, []);

  const run = useCallback(() => void useWorkspace.getState().run(), []);

  // Shortcuts outside the editor (the editor registers its own below).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      if (e.key === "'") { e.preventDefault(); run(); }
      if (e.key === "Enter") { e.preventDefault(); void submit(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [run, submit]);

  const onMount: OnMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Quote, run);
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => void submit());
  };

  if (error) return <div className="pt-20"><ErrorState message={error} onRetry={reload} /></div>;
  const problem = ws.problem && loaded && ws.problem.id === loaded.id ? ws.problem : null;
  if (loading || !problem) return <PageLoader label="Opening problem" />;

  const busy = ws.running || ws.submitting;
  const langOptions = LANGUAGES.filter((l) => problem.codeSnippets[l.id] !== undefined);
  const monacoLang = LANGUAGES.find((l) => l.id === ws.language)?.monaco ?? "plaintext";
  const nav = problem.navigation;

  const left = (
    <section className="flex h-full flex-col overflow-hidden rounded-xl border border-ink-700/70 bg-ink-850">
      <div className="flex h-10 shrink-0 items-center border-b border-ink-700/70 px-2">
        <Tabs value={leftTab} onChange={setLeftTab} tabs={[
          { id: "description", label: "Description", icon: <FileText className="h-3.5 w-3.5" /> },
          { id: "editorial", label: "Editorial", icon: problem.editorial ? <ScrollText className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" /> },
          { id: "submissions", label: "Submissions", icon: <History className="h-3.5 w-3.5" /> },
        ]} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {leftTab === "description" && <DescriptionPanel problem={problem} />}
        {leftTab === "editorial" && <EditorialPanel problem={problem} onOpenTutor={() => setTutorOpen(true)} />}
        {leftTab === "submissions" && <SubmissionsPanel problemId={problem.id} />}
      </div>
    </section>
  );

  const editor = (
    <section className="flex h-full flex-col overflow-hidden rounded-xl border border-ink-700/70 bg-ink-850">
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-ink-700/70 px-2">
        <select value={ws.language} onChange={(e) => ws.setLanguage(e.target.value as Language)} className="h-7 rounded-md border border-ink-600 bg-ink-800 px-2 text-[13px] text-ink-100 focus:outline-none" aria-label="Language">
          {langOptions.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
        </select>
        <span className="hidden text-[11px] text-ink-500 xl:inline">Saved locally</span>
        <div className="ml-auto flex items-center gap-1">
          <span className="hidden items-center gap-1 text-[11px] text-ink-500 md:flex"><span className="kbd">{MOD}</span><span className="kbd">'</span> run</span>
          <span className="hidden items-center gap-1 pl-2 text-[11px] text-ink-500 md:flex"><span className="kbd">{MOD}</span><span className="kbd">↵</span> submit</span>
          <button className="btn btn-ghost btn-icon ml-1" title="Reset to starter code" aria-label="Reset code" onClick={() => ws.resetCode()}><RotateCcw className="h-3.5 w-3.5" /></button>
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <Editor
          language={monacoLang}
          value={ws.code}
          onChange={(v) => ws.setCode(v ?? "")}
          theme="codejitsu"
          beforeMount={defineTheme}
          onMount={onMount}
          loading={<Spinner className="text-ember-500" />}
          options={{
            fontFamily: "'JetBrains Mono Variable', ui-monospace, monospace",
            fontSize: 13.5,
            lineHeight: 21,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            cursorSmoothCaretAnimation: "on",
            padding: { top: 12 },
            tabSize: 4,
            automaticLayout: true,
            renderLineHighlight: "all",
            bracketPairColorization: { enabled: true },
            scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
          }}
        />
      </div>
    </section>
  );

  const consolePanel = (
    <section className="h-full overflow-hidden rounded-xl border border-ink-700/70 bg-ink-850">
      <ConsolePanel />
    </section>
  );

  const tutor = (
    <section className="h-full overflow-hidden rounded-xl border border-ink-700/70">
      <TutorPanel problemId={problem.id} getCode={() => codeRef.current} language={ws.language} onClose={() => setTutorOpen(false)} />
    </section>
  );

  return (
    <div className="flex h-screen flex-col bg-ink-900">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-ink-700/60 px-3">
        <Link to="/" aria-label="Dashboard" className="mr-1"><LogoMark className="h-6 w-6" /></Link>
        <Link to="/problems" className="btn btn-ghost btn-sm"><ListChecks className="h-4 w-4" /> <span className="hidden sm:inline">Problems</span></Link>
        <div className="flex items-center">
          <button className="btn btn-ghost btn-icon" disabled={!nav.prev} onClick={() => nav.prev && navigate(problemPath(nav.prev))} title={nav.prev ? `Previous: ${nav.prev.title}` : undefined} aria-label="Previous problem"><ChevronLeft className="h-4 w-4" /></button>
          <button className="btn btn-ghost btn-icon" disabled={!nav.next} onClick={() => nav.next && navigate(problemPath(nav.next))} title={nav.next ? `Next: ${nav.next.title}` : undefined} aria-label="Next problem"><ChevronRight className="h-4 w-4" /></button>
        </div>
        <span className="hidden max-w-[28ch] truncate text-sm text-ink-300 lg:inline">{problem.title}</span>

        <div className="mx-auto flex items-center gap-2">
          <button className="btn btn-secondary btn-sm" onClick={run} disabled={busy}>
            {ws.running ? <Spinner className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />} Run
          </button>
          <button className="btn btn-success btn-sm" onClick={() => void submit()} disabled={busy}>
            {ws.submitting ? <Spinner className="h-3.5 w-3.5" /> : <CloudUpload className="h-3.5 w-3.5" />} Submit
          </button>
        </div>

        <button className="btn btn-ghost btn-icon" onClick={() => setSaveOpen(true)} title="Save to playlist" aria-label="Save to playlist"><BookmarkPlus className="h-4 w-4" /></button>
        <button onClick={() => setTutorOpen((o) => !o)}
          className={cn("btn btn-sm", tutorOpen ? "bg-ember-500/15 text-ember-300 ring-1 ring-ember-500/40" : "btn-secondary")}>
          <Bot className="h-4 w-4" /> <span className="hidden sm:inline">AI Sensei</span>
        </button>
        <UserMenu />
      </header>

      <div className="min-h-0 flex-1 p-2">
        {wide ? (
          <WideLayout tutorOpen={tutorOpen} left={left} editor={editor} consolePanel={consolePanel} tutor={tutor} />
        ) : (
          <div className="flex h-full flex-col gap-2 overflow-y-auto">
            <div className="h-[70vh] shrink-0">{left}</div>
            <div className="h-[60vh] shrink-0">{editor}</div>
            <div className="h-[50vh] shrink-0">{consolePanel}</div>
            {tutorOpen && <div className="h-[75vh] shrink-0">{tutor}</div>}
          </div>
        )}
      </div>
      <AddToPlaylistModal problemId={problem.id} open={saveOpen} onClose={() => setSaveOpen(false)} />
    </div>
  );
}

/** Three columns (problem | editor over console | optional tutor), with sizes saved per arrangement. */
function WideLayout({ tutorOpen, left, editor, consolePanel, tutor }: { tutorOpen: boolean; left: React.ReactNode; editor: React.ReactNode; consolePanel: React.ReactNode; tutor: React.ReactNode }) {
  const panelIds = tutorOpen ? ["left", "right", "tutor"] : ["left", "right"];
  const columns = useDefaultLayout({ id: "cj-workspace", panelIds, storage: localStorage });
  const rows = useDefaultLayout({ id: "cj-workspace-editor", storage: localStorage });
  return (
    <Group key={tutorOpen ? "with-tutor" : "plain"} orientation="horizontal" defaultLayout={columns.defaultLayout} onLayoutChanged={columns.onLayoutChanged}>
      <Panel id="left" defaultSize={tutorOpen ? "34" : "44"} minSize="22">{left}</Panel>
      <Separator />
      <Panel id="right" minSize="30">
        <Group orientation="vertical" defaultLayout={rows.defaultLayout} onLayoutChanged={rows.onLayoutChanged}>
          <Panel id="editor" defaultSize="64" minSize="25">{editor}</Panel>
          <Separator />
          <Panel id="console" defaultSize="36" minSize="15">{consolePanel}</Panel>
        </Group>
      </Panel>
      {tutorOpen && (
        <>
          <Separator />
          <Panel id="tutor" defaultSize="28" minSize="22">{tutor}</Panel>
        </>
      )}
    </Group>
  );
}

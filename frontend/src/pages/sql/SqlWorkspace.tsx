import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Editor, { type OnMount } from "@monaco-editor/react";
import { format as formatSql } from "sql-formatter";
import { BookmarkPlus, Bot, ChevronLeft, ChevronRight, CloudUpload, Database, FileText, History, Lock, Play, RotateCcw, ScrollText, Table2, WandSparkles } from "lucide-react";
import { api } from "../../lib/api";
import { useAsync } from "../../lib/useAsync";
import { problemPath } from "../../lib/format";
import { cn } from "../../lib/cn";
import { sqlEngine } from "../../lib/sql/client";
import { registerSqlCompletions } from "../../lib/sql/monaco";
import { useSqlWorkspace } from "../../store/useSqlStore";
import { useTutorStore } from "../../store/useTutorStore";
import { UserMenu } from "../../components/layout/AppShell";
import { ErrorState, LogoMark, PageLoader, Spinner, Tabs } from "../../components/ui";
import { EditorialPanel } from "../../components/workspace/ProblemPanels";
import { TutorPanel } from "../../components/workspace/TutorPanel";
import { AddToPlaylistModal } from "../../components/playlists/AddToPlaylist";
import { defineTheme, EDITOR_OPTIONS, useIsWide } from "../../components/workspace/editor";
import { WideLayout } from "../../components/workspace/WideLayout";
import { MOD, SqlDescription, SqlResultsPanel, SqlSchemaPanel, SqlSubmissions } from "../../components/sql/SqlPanels";
import { EngineBadge } from "../../components/sql/EngineBadge";

type LeftTab = "description" | "schema" | "editorial" | "submissions";

export default function SqlWorkspace() {
  const { idOrSlug = "" } = useParams();
  const navigate = useNavigate();
  const wide = useIsWide();
  const { data: loaded, error, loading, reload } = useAsync(() => api.sqlProblem(idOrSlug), [idOrSlug]);
  const ws = useSqlWorkspace();
  const [leftTab, setLeftTab] = useState<LeftTab>("description");
  const [tutorOpen, setTutorOpen] = useState(() => localStorage.getItem("cj:tutor-open") === "1");
  const [saveOpen, setSaveOpen] = useState(false);
  const codeRef = useRef("");
  codeRef.current = ws.code;
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);

  useEffect(() => {
    void sqlEngine.boot().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (loaded) ws.init(loaded);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  useEffect(() => {
    localStorage.setItem("cj:tutor-open", tutorOpen ? "1" : "0");
  }, [tutorOpen]);

  // Error squiggle at the position Postgres reported.
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const model = editor?.getModel();
    if (!editor || !monaco || !model) return;
    const m = ws.marker;
    monaco.editor.setModelMarkers(
      model,
      "sql",
      m
        ? [
            {
              startLineNumber: m.line,
              startColumn: m.column,
              endLineNumber: m.line,
              endColumn: model.getWordAtPosition({ lineNumber: m.line, column: m.column })?.endColumn ?? m.column + 1,
              message: m.message,
              severity: monaco.MarkerSeverity.Error,
            },
          ]
        : []
    );
  }, [ws.marker]);

  const submit = useCallback(async () => {
    const result = await useSqlWorkspace.getState().submitQuery();
    if (result) {
      reload();
      void useTutorStore.getState().refreshStatus?.();
    }
  }, [reload]);

  const onMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    registerSqlCompletions(monaco);
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => void useSqlWorkspace.getState().runQuery());
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, () => void submit());
    editor.focus();
  };

  const loadIntoEditor = (sql: string) => {
    ws.setCode(sql);
    editorRef.current?.focus();
  };

  const format = () => {
    try {
      ws.setCode(formatSql(ws.code, { language: "postgresql", keywordCase: "upper", tabWidth: 2 }));
    } catch {
      /* leave invalid SQL alone */
    }
  };

  const preview = (table: string) => {
    if (ws.problem?.sql.mode !== "query") return;
    loadIntoEditor(`SELECT *\nFROM ${table}\nLIMIT 10;`);
    void useSqlWorkspace.getState().runQuery();
  };

  if (error) {
    return (
      <div className="grid h-screen place-items-center px-6">
        <ErrorState message={error} onRetry={reload} />
      </div>
    );
  }
  if (loading && !loaded) return <PageLoader label="Loading problem" />;
  if (!loaded || !ws.problem) return <PageLoader label="Loading problem" />;

  const problem = ws.problem;
  const nav = problem.navigation;
  const busy = ws.running || ws.submitting;

  const left = (
    <section className="flex h-full flex-col overflow-hidden rounded-xl border border-ink-700/70 bg-ink-850">
      <div className="border-b border-ink-700/70 px-2 py-1.5">
        <Tabs
          value={leftTab}
          onChange={setLeftTab}
          tabs={[
            { id: "description", label: "Problem", icon: <FileText className="h-3.5 w-3.5" /> },
            { id: "schema", label: "Schema", icon: <Table2 className="h-3.5 w-3.5" /> },
            {
              id: "editorial",
              label: "Editorial",
              icon: problem.progress.editorialUnlocked ? <ScrollText className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />,
            },
            { id: "submissions", label: "Submissions", icon: <History className="h-3.5 w-3.5" /> },
          ]}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {leftTab === "description" && <SqlDescription problem={problem} />}
        {leftTab === "schema" && <SqlSchemaPanel tables={ws.tables} onPreview={problem.sql.mode === "query" ? preview : undefined} />}
        {leftTab === "editorial" && (
          <div className="px-5 py-5">
            <EditorialPanel problem={problem} onOpenTutor={() => setTutorOpen(true)} />
          </div>
        )}
        {leftTab === "submissions" && <SqlSubmissions problemId={problem.id} onLoad={loadIntoEditor} />}
      </div>
    </section>
  );

  const editor = (
    <section className="flex h-full flex-col overflow-hidden rounded-xl border border-ink-700/70 bg-ink-850">
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-ink-700/70 px-3">
        <Database className="h-4 w-4 text-ember-400" />
        <span className="text-sm font-medium text-ink-200">PostgreSQL</span>
        <EngineBadge />
        <div className="ml-auto flex items-center gap-1">
          <button className="btn btn-ghost btn-sm" onClick={format} title="Format SQL">
            <WandSparkles className="h-3.5 w-3.5" /> Format
          </button>
          <button className="btn btn-ghost btn-icon" onClick={ws.resetCode} title="Reset to starter" aria-label="Reset to starter">
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <Editor
          language="sql"
          value={ws.code}
          onChange={(v) => ws.setCode(v ?? "")}
          theme="codejitsu"
          beforeMount={defineTheme}
          onMount={onMount}
          loading={<Spinner className="text-ember-500" />}
          options={{ ...EDITOR_OPTIONS, tabSize: 2, quickSuggestions: { other: true, comments: false, strings: false } }}
        />
      </div>
    </section>
  );

  const resultsPanel = (
    <section className="h-full overflow-hidden rounded-xl border border-ink-700/70 bg-ink-850">
      <SqlResultsPanel onLoad={loadIntoEditor} />
    </section>
  );

  const tutor = (
    <section className="h-full overflow-hidden rounded-xl border border-ink-700/70">
      <TutorPanel problemId={problem.id} getCode={() => codeRef.current} language="SQL" onClose={() => setTutorOpen(false)} />
    </section>
  );

  return (
    <div className="flex h-screen flex-col bg-ink-900">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-ink-700/60 px-3">
        <Link to="/" aria-label="Dashboard" className="mr-1"><LogoMark className="h-6 w-6" /></Link>
        <Link to="/sql" className="btn btn-ghost btn-sm"><Database className="h-4 w-4" /> <span className="hidden sm:inline">SQL Lab</span></Link>
        <div className="flex items-center">
          <button className="btn btn-ghost btn-icon" disabled={!nav.prev} onClick={() => nav.prev && navigate(problemPath({ ...nav.prev, kind: "SQL" }))} title={nav.prev ? `Previous: ${nav.prev.title}` : undefined} aria-label="Previous problem"><ChevronLeft className="h-4 w-4" /></button>
          <button className="btn btn-ghost btn-icon" disabled={!nav.next} onClick={() => nav.next && navigate(problemPath({ ...nav.next, kind: "SQL" }))} title={nav.next ? `Next: ${nav.next.title}` : undefined} aria-label="Next problem"><ChevronRight className="h-4 w-4" /></button>
        </div>
        <span className="hidden max-w-[28ch] truncate text-sm text-ink-300 lg:inline">{problem.title}</span>

        <div className="mx-auto flex items-center gap-2">
          <button className="btn btn-secondary btn-sm" onClick={() => void ws.runQuery()} disabled={busy} title={`Run on the sample data (${MOD}+Enter)`}>
            {ws.running ? <Spinner className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />} Run
          </button>
          <button className="btn btn-success btn-sm" onClick={() => void submit()} disabled={busy} title={`Grade on every dataset (${MOD}+Shift+Enter)`}>
            {ws.submitting ? <Spinner className="h-3.5 w-3.5" /> : <CloudUpload className="h-3.5 w-3.5" />} Submit
          </button>
        </div>

        <button className="btn btn-ghost btn-icon" onClick={() => setSaveOpen(true)} title="Save to playlist" aria-label="Save to playlist"><BookmarkPlus className="h-4 w-4" /></button>
        <button
          onClick={() => setTutorOpen((o) => !o)}
          className={cn("btn btn-sm", tutorOpen ? "bg-ember-500/15 text-ember-300 ring-1 ring-ember-500/40" : "btn-secondary")}
        >
          <Bot className="h-4 w-4" /> <span className="hidden sm:inline">AI Sensei</span>
        </button>
        <UserMenu />
      </header>

      <div className="min-h-0 flex-1 p-2">
        {wide ? (
          <WideLayout storageKey="cj-sql-workspace" tutorOpen={tutorOpen} left={left} editor={editor} consolePanel={resultsPanel} tutor={tutor} />
        ) : (
          <div className="flex h-full flex-col gap-2 overflow-y-auto">
            <div className="h-[70vh] shrink-0">{left}</div>
            <div className="h-[50vh] shrink-0">{editor}</div>
            <div className="h-[60vh] shrink-0">{resultsPanel}</div>
            {tutorOpen && <div className="h-[75vh] shrink-0">{tutor}</div>}
          </div>
        )}
      </div>
      <AddToPlaylistModal problemId={problem.id} open={saveOpen} onClose={() => setSaveOpen(false)} />
    </div>
  );
}

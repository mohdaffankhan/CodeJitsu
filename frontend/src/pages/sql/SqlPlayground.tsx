import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Editor, { type OnMount } from "@monaco-editor/react";
import { format as formatSql } from "sql-formatter";
import toast from "react-hot-toast";
import { Database, FileUp, Gauge, Link2, Network, Play, RotateCcw, Table2, WandSparkles } from "lucide-react";
import type { TableInfo } from "@sql-shared/runner";
import { lineColAt } from "@sql-shared/policy";
import { api } from "../../lib/api";
import { useAsync } from "../../lib/useAsync";
import { cn } from "../../lib/cn";
import { sqlEngine } from "../../lib/sql/client";
import { registerSqlCompletions, setCompletionSchema } from "../../lib/sql/monaco";
import { csvToTable, type CsvTable } from "../../lib/sql/csv";
import type { PlaygroundOutcome } from "../../lib/sql/sql.worker";
import type { SqlDatabaseInfo } from "../../lib/types";
import { UserMenu } from "../../components/layout/AppShell";
import { ErrorState, LogoMark, Modal, PageLoader, Spinner, Tabs } from "../../components/ui";
import { defineTheme, EDITOR_OPTIONS, useIsWide } from "../../components/workspace/editor";
import { SchemaBrowser } from "../../components/sql/SchemaBrowser";
import { ErDiagram } from "../../components/sql/ErDiagram";
import { ResultGrid, rowCount } from "../../components/sql/ResultGrid";
import { PlanView } from "../../components/sql/PlanView";
import { EngineBadge } from "../../components/sql/EngineBadge";
import { MOD } from "../../components/sql/SqlPanels";
import { Group, Panel, Separator } from "react-resizable-panels";

const EMPTY_DB = "empty";
const STARTERS: Record<string, string> = {
  shop: "-- Dojo Supply Co.: try a join\nSELECT c.name, COUNT(o.id) AS orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.name\nORDER BY orders DESC, c.name;\n",
  company: "-- Kumite Labs: who reports to whom?\nSELECT e.first_name || ' ' || e.last_name AS employee,\n       m.first_name || ' ' || m.last_name AS manager\nFROM employees e\nLEFT JOIN employees m ON m.id = e.manager_id\nORDER BY manager NULLS FIRST, employee;\n",
  [EMPTY_DB]: "-- An empty database: create anything you like.\nCREATE TABLE notes (id SERIAL PRIMARY KEY, body TEXT NOT NULL);\nINSERT INTO notes (body) VALUES ('hello'), ('postgres in the browser');\nSELECT * FROM notes;\n",
};

/** base64url so a query fits in a link hash (stays on this device; never sent to the server). */
const encodeQuery = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const decodeQuery = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));

export default function SqlPlayground() {
  const { data: databases, error, reload } = useAsync(() => api.sqlDatabases(), []);
  const [params, setParams] = useSearchParams();
  const dbName = params.get("db") ?? "shop";
  const wide = useIsWide();

  const [code, setCode] = useState(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1)).get("q");
    if (hash) {
      try {
        return decodeQuery(hash);
      } catch {
        /* ignore a broken link */
      }
    }
    return localStorage.getItem(`cj:playground:${dbName}`) ?? STARTERS[dbName] ?? STARTERS.shop;
  });
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [loadingDb, setLoadingDb] = useState(true);
  const [running, setRunning] = useState(false);
  const [outcome, setOutcome] = useState<PlaygroundOutcome | null>(null);
  const [plan, setPlan] = useState<{ plan: unknown } | { error: string } | null>(null);
  const [tab, setTab] = useState<"results" | "plan">("results");
  const [sideTab, setSideTab] = useState<"tables" | "diagram">("tables");
  const [csvOpen, setCsvOpen] = useState(false);
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);
  const codeRef = useRef(code);
  codeRef.current = code;

  const refreshSchema = useCallback(async () => {
    const t = await sqlEngine.playgroundIntrospect();
    setTables(t);
    setCompletionSchema(t);
  }, []);

  const loadDatabase = useCallback(
    async (db: SqlDatabaseInfo | null) => {
      setLoadingDb(true);
      setOutcome(null);
      setPlan(null);
      try {
        await sqlEngine.playgroundLoad(db?.setup ?? "");
        await refreshSchema();
      } catch (err) {
        toast.error(`Could not load the database: ${(err as Error).message}`);
      } finally {
        setLoadingDb(false);
      }
    },
    [refreshSchema]
  );

  const current = databases?.find((d) => d.name === dbName) ?? null;
  useEffect(() => {
    if (databases) void loadDatabase(dbName === EMPTY_DB ? null : current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [databases, dbName]);

  // A timed-out query restarts the worker, which empties the playground: reload it.
  useEffect(
    () =>
      sqlEngine.subscribe((_s, event) => {
        if (event === "reset" && databases) void loadDatabase(dbName === EMPTY_DB ? null : current);
      }),
    [databases, dbName, current, loadDatabase]
  );

  useEffect(() => {
    localStorage.setItem(`cj:playground:${dbName}`, code);
  }, [code, dbName]);

  const setMarker = (sql: string, position: number | undefined, message: string) => {
    const model = editorRef.current?.getModel();
    const monaco = monacoRef.current;
    if (!model || !monaco) return;
    if (position === undefined) return monaco.editor.setModelMarkers(model, "sql", []);
    const { line, column } = lineColAt(sql, position);
    monaco.editor.setModelMarkers(model, "sql", [
      { startLineNumber: line, startColumn: column, endLineNumber: line, endColumn: column + 1, message, severity: monaco.MarkerSeverity.Error },
    ]);
  };

  const run = useCallback(async () => {
    const sql = codeRef.current;
    if (!sql.trim()) return;
    setRunning(true);
    setTab("results");
    try {
      const r = await sqlEngine.playgroundExec(sql);
      setOutcome(r);
      setMarker(sql, r.ok ? undefined : r.position, r.ok ? "" : r.error);
      // DDL may have changed the schema.
      if (r.statements.some((s) => /^(CREATE|ALTER|DROP|TRUNCATE|INSERT|UPDATE|DELETE)/.test(s.command))) void refreshSchema();
    } catch (err) {
      setOutcome({ ok: false, error: (err as Error).message, ms: 0, statements: [] });
    } finally {
      setRunning(false);
    }
  }, [refreshSchema]);

  const explain = async () => {
    setTab("plan");
    try {
      const r = await sqlEngine.playgroundExplain(codeRef.current);
      setPlan(r.ok ? { plan: r.plan } : { error: r.error });
    } catch (err) {
      setPlan({ error: (err as Error).message });
    }
  };

  const share = async () => {
    const url = `${window.location.origin}/sql/playground?db=${encodeURIComponent(dbName)}#q=${encodeQuery(code)}`;
    await navigator.clipboard.writeText(url);
    toast.success("Link copied — it contains your query");
  };

  const onMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    registerSqlCompletions(monaco);
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => void run());
    editor.focus();
  };

  if (error) return <div className="grid h-screen place-items-center"><ErrorState message={error} onRetry={reload} /></div>;
  if (!databases) return <PageLoader label="Loading databases" />;

  const side = (
    <section className="flex h-full flex-col overflow-hidden rounded-xl border border-ink-700/70 bg-ink-850">
      <div className="space-y-2 border-b border-ink-700/70 p-3">
        <label className="label" htmlFor="pg-db">Database</label>
        <select
          id="pg-db"
          className="input h-9"
          value={dbName}
          onChange={(e) => {
            setParams({ db: e.target.value });
            setCode(localStorage.getItem(`cj:playground:${e.target.value}`) ?? STARTERS[e.target.value] ?? STARTERS[EMPTY_DB]);
          }}
        >
          {databases.map((d) => (
            <option key={d.name} value={d.name}>{d.title}</option>
          ))}
          <option value={EMPTY_DB}>Empty database</option>
        </select>
        {current && <p className="text-xs text-ink-400">{current.description}</p>}
        <div className="flex gap-2 pt-1">
          <button className="btn btn-secondary btn-sm flex-1" onClick={() => void loadDatabase(dbName === EMPTY_DB ? null : current)} disabled={loadingDb}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset data
          </button>
          <button className="btn btn-secondary btn-sm flex-1" onClick={() => setCsvOpen(true)}>
            <FileUp className="h-3.5 w-3.5" /> Import CSV
          </button>
        </div>
      </div>
      <div className="border-b border-ink-700/70 px-2 py-1.5">
        <Tabs
          value={sideTab}
          onChange={setSideTab}
          tabs={[
            { id: "tables", label: "Tables", icon: <Table2 className="h-3.5 w-3.5" /> },
            { id: "diagram", label: "Diagram", icon: <Network className="h-3.5 w-3.5" /> },
          ]}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-3">
        {loadingDb ? (
          <div className="grid h-32 place-items-center text-sm text-ink-400"><span className="inline-flex items-center gap-2"><Spinner className="h-4 w-4" /> Loading…</span></div>
        ) : sideTab === "tables" ? (
          <SchemaBrowser
            tables={tables}
            defaultOpen={tables.length <= 3}
            onPreview={(t) => {
              const sql = `SELECT *\nFROM ${t}\nLIMIT 25;`;
              setCode(sql);
              codeRef.current = sql;
              void run();
            }}
          />
        ) : (
          <ErDiagram tables={tables} />
        )}
      </div>
    </section>
  );

  const editor = (
    <section className="flex h-full flex-col overflow-hidden rounded-xl border border-ink-700/70 bg-ink-850">
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-ink-700/70 px-3">
        <Database className="h-4 w-4 text-ember-400" />
        <span className="text-sm font-medium text-ink-200">Playground</span>
        <EngineBadge />
        <div className="ml-auto flex items-center gap-1">
          <button className="btn btn-ghost btn-sm" onClick={() => { try { setCode(formatSql(code, { language: "postgresql", keywordCase: "upper", tabWidth: 2 })); } catch { /* invalid SQL */ } }}>
            <WandSparkles className="h-3.5 w-3.5" /> Format
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => void share()} title="Copy a link to this query">
            <Link2 className="h-3.5 w-3.5" /> Share
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <Editor
          language="sql"
          value={code}
          onChange={(v) => setCode(v ?? "")}
          theme="codejitsu"
          beforeMount={defineTheme}
          onMount={onMount}
          loading={<Spinner className="text-ember-500" />}
          options={{ ...EDITOR_OPTIONS, tabSize: 2 }}
        />
      </div>
    </section>
  );

  const results = (
    <section className="flex h-full flex-col overflow-hidden rounded-xl border border-ink-700/70 bg-ink-850">
      <div className="flex items-center gap-2 border-b border-ink-700/70 px-2 py-1.5">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "results", label: "Results", icon: <Table2 className="h-3.5 w-3.5" /> },
            { id: "plan", label: "Query plan", icon: <Gauge className="h-3.5 w-3.5" /> },
          ]}
        />
        {outcome && <span className="ml-auto text-xs text-ink-400">{outcome.ms} ms</span>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {tab === "plan" ? (
          plan ? "error" in plan ? <pre className="font-mono text-[12.5px] whitespace-pre-wrap text-hard">{plan.error}</pre> : <PlanView plan={plan.plan} /> : <p className="text-sm text-ink-400">Explain a single SELECT to see how Postgres runs it.</p>
        ) : running ? (
          <div className="grid h-24 place-items-center"><Spinner className="h-5 w-5 text-ember-500" /></div>
        ) : !outcome ? (
          <p className="text-sm text-ink-400">
            Press <span className="kbd">{MOD}</span> + <span className="kbd">Enter</span> to run. Everything here — tables you create, rows you change — stays in this tab. Reset data restores the sample.
          </p>
        ) : (
          <PlaygroundResults outcome={outcome} />
        )}
      </div>
    </section>
  );

  return (
    <div className="flex h-screen flex-col bg-ink-900">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-ink-700/60 px-3">
        <Link to="/" aria-label="Dashboard" className="mr-1"><LogoMark className="h-6 w-6" /></Link>
        <Link to="/sql" className="btn btn-ghost btn-sm"><Database className="h-4 w-4" /> SQL Lab</Link>
        <span className="text-sm text-ink-400">/ Playground</span>
        <div className="mx-auto flex items-center gap-2">
          <button className="btn btn-primary btn-sm" onClick={() => void run()} disabled={running || loadingDb} title={`${MOD}+Enter`}>
            {running ? <Spinner className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />} Run
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => void explain()} disabled={loadingDb}>
            <Gauge className="h-3.5 w-3.5" /> Explain
          </button>
        </div>
        <UserMenu />
      </header>
      <div className="min-h-0 flex-1 p-2">
        {wide ? (
          <Group orientation="horizontal">
            <Panel id="side" defaultSize="26" minSize="18">{side}</Panel>
            <Separator />
            <Panel id="main" minSize="40">
              <Group orientation="vertical">
                <Panel id="editor" defaultSize="50" minSize="20">{editor}</Panel>
                <Separator />
                <Panel id="results" defaultSize="50" minSize="15">{results}</Panel>
              </Group>
            </Panel>
          </Group>
        ) : (
          <div className="flex h-full flex-col gap-2 overflow-y-auto">
            <div className="h-[45vh] shrink-0">{editor}</div>
            <div className="h-[55vh] shrink-0">{results}</div>
            <div className="h-[60vh] shrink-0">{side}</div>
          </div>
        )}
      </div>
      <CsvImportModal
        open={csvOpen}
        onClose={() => setCsvOpen(false)}
        existing={tables.map((t) => t.name)}
        onImported={async (name) => {
          await refreshSchema();
          const sql = `SELECT *\nFROM ${name}\nLIMIT 25;`;
          setCode(sql);
          codeRef.current = sql;
          void run();
        }}
      />
    </div>
  );
}

function PlaygroundResults({ outcome }: { outcome: PlaygroundOutcome }) {
  const withRows = outcome.statements.filter((s) => s.result);
  const last = withRows.at(-1);
  return (
    <div className="space-y-3">
      {outcome.statements.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {outcome.statements.map((s, i) => (
            <span key={i} className="chip font-mono">
              {s.command}
              {s.result ? ` · ${rowCount(s.result.rows.length)}` : s.affected ? ` · ${s.affected} affected` : ""}
            </span>
          ))}
        </div>
      )}
      {!outcome.ok && (
        <pre className="overflow-x-auto rounded-lg border border-hard/30 bg-hard/5 px-3 py-2.5 font-mono text-[12.5px] whitespace-pre-wrap text-hard">{outcome.error}</pre>
      )}
      {withRows.slice(0, -1).map((s, i) => (
        <details key={i} className="rounded-lg border border-ink-700/70">
          <summary className="cursor-pointer px-3 py-1.5 text-xs text-ink-400">Result of statement {outcome.statements.indexOf(s) + 1} ({s.command})</summary>
          <div className="p-2"><ResultGrid result={s.result!} maxHeight="16rem" /></div>
        </details>
      ))}
      {last && <ResultGrid result={last.result!} />}
      {outcome.ok && !withRows.length && <p className="text-sm text-easy">Done.</p>}
    </div>
  );
}

function CsvImportModal({ open, onClose, existing, onImported }: { open: boolean; onClose: () => void; existing: string[]; onImported: (name: string) => void }) {
  const [table, setTable] = useState<CsvTable | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onFile = async (file: File | undefined) => {
    setErr(null);
    setTable(null);
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return setErr("Files up to 5 MB, please.");
    try {
      const t = csvToTable(file.name, await file.text());
      if (t.rows.length > 50_000) return setErr("Up to 50,000 rows, please.");
      setTable(t);
      setName(t.name);
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  const doImport = async () => {
    if (!table) return;
    const clean = name.trim().toLowerCase();
    if (!/^[a-z_][a-z0-9_]{0,49}$/.test(clean)) return setErr("Use a simple table name: letters, digits and underscores.");
    if (existing.includes(clean)) return setErr(`A table named ${clean} already exists.`);
    setBusy(true);
    try {
      const r = await sqlEngine.playgroundImport(clean, table.columns, table.rows);
      toast.success(`Imported ${r.rows} rows into ${clean}`);
      onClose();
      setTable(null);
      onImported(clean);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Import a CSV file"
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => void doImport()} disabled={!table || busy}>
            {busy && <Spinner className="h-4 w-4" />} Create table
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-ink-400">The file is read in your browser and loaded into the playground database. Nothing is uploaded.</p>
        <input type="file" accept=".csv,.tsv,text/csv" className="block w-full text-sm text-ink-300 file:mr-3 file:rounded-md file:border-0 file:bg-ink-700 file:px-3 file:py-1.5 file:text-ink-100" onChange={(e) => void onFile(e.target.files?.[0])} />
        {table && (
          <>
            <div>
              <label className="label" htmlFor="csv-name">Table name</label>
              <input id="csv-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <p className="text-xs text-ink-400">
              {table.rows.length} rows · column types guessed from the data:{" "}
              {table.columns.map((c) => (
                <span key={c.name} className="mr-2 font-mono text-ink-300">{c.name} <span className="text-ink-500">{c.type}</span></span>
              ))}
            </p>
            <ResultGrid
              result={{ columns: table.columns.map((c) => c.name), types: table.columns.map(() => 25), rows: table.rows.slice(0, 5) }}
              className={cn("max-h-48")}
            />
          </>
        )}
        {err && <p className="text-sm text-hard">{err}</p>}
      </div>
    </Modal>
  );
}

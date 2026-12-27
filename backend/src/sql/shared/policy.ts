/**
 * Statement policy for learner SQL. Shared verbatim by the browser worker and
 * the server judge (no imports), so "Run" and "Submit" reject exactly the same
 * things.
 *
 * Every learner statement runs inside BEGIN … ROLLBACK on a throwaway dataset,
 * so the policy is not what keeps data safe. It exists to keep that envelope
 * intact (no COMMIT/ROLLBACK/SAVEPOINT escaping the transaction), to keep the
 * session clean between runs (no SET, PREPARE, LISTEN, cursors WITH HOLD), and
 * to refuse the handful of server functions that touch files, sleep or signal.
 */

export type SqlMode = "query" | "mutation";

export type Statement = {
  /** Source text of the statement, trimmed, without the trailing semicolon. */
  text: string;
  /** Offset of the statement's first character in the original source. */
  start: number;
  /** Lower-cased bare words outside strings, comments and quoted identifiers. */
  words: string[];
};

export type PolicyResult =
  | { ok: true; statements: Statement[] }
  | { ok: false; error: string; offset?: number };

export const MAX_SQL_LENGTH = 20_000;
export const MAX_STATEMENTS = 20;

/**
 * Splits SQL into statements on top-level semicolons. Understands -- and nested
 * block comments, '' and E'' strings, "quoted" identifiers and $tag$ dollar
 * quotes, so a semicolon or keyword inside any of those is ignored.
 */
export function splitStatements(sql: string): Statement[] {
  const out: Statement[] = [];
  let words: string[] = [];
  let stmtStart = -1;
  let i = 0;
  const n = sql.length;

  const flush = (end: number) => {
    if (stmtStart >= 0) {
      const text = sql.slice(stmtStart, end).trim();
      if (text) out.push({ text, start: stmtStart, words });
    }
    words = [];
    stmtStart = -1;
  };
  const mark = (at: number) => {
    if (stmtStart < 0) stmtStart = at;
  };

  while (i < n) {
    const c = sql[i];
    const next = sql[i + 1];

    if (c === "-" && next === "-") {
      while (i < n && sql[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && next === "*") {
      let depth = 1;
      i += 2;
      while (i < n && depth > 0) {
        if (sql[i] === "/" && sql[i + 1] === "*") {
          depth++;
          i += 2;
        } else if (sql[i] === "*" && sql[i + 1] === "/") {
          depth--;
          i += 2;
        } else i++;
      }
      continue;
    }
    if (c === ";") {
      flush(i);
      i++;
      continue;
    }
    if (/\s/.test(c)) {
      i++;
      continue;
    }

    mark(i);

    // E'…' strings allow backslash escapes.
    if ((c === "e" || c === "E") && next === "'") {
      i += 2;
      while (i < n) {
        if (sql[i] === "\\") i += 2;
        else if (sql[i] === "'" && sql[i + 1] === "'") i += 2;
        else if (sql[i] === "'") {
          i++;
          break;
        } else i++;
      }
      continue;
    }
    if (c === "'") {
      i++;
      while (i < n) {
        if (sql[i] === "'" && sql[i + 1] === "'") i += 2;
        else if (sql[i] === "'") {
          i++;
          break;
        } else i++;
      }
      continue;
    }
    if (c === '"') {
      i++;
      while (i < n) {
        if (sql[i] === '"' && sql[i + 1] === '"') i += 2;
        else if (sql[i] === '"') {
          i++;
          break;
        } else i++;
      }
      continue;
    }
    if (c === "$") {
      const tag = /^\$[A-Za-z_]*\$/.exec(sql.slice(i, i + 64));
      if (tag) {
        const close = sql.indexOf(tag[0], i + tag[0].length);
        i = close < 0 ? n : close + tag[0].length;
        continue;
      }
      i++;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i + 1;
      while (j < n && /[A-Za-z0-9_$]/.test(sql[j])) j++;
      words.push(sql.slice(i, j).toLowerCase());
      i = j;
      continue;
    }
    i++;
  }
  flush(n);
  return out;
}

/** Statements that would leave the BEGIN … ROLLBACK envelope or change the session. */
const FORBIDDEN_FIRST_WORDS: Record<string, string> = {
  begin: "Transactions are managed for you; remove BEGIN.",
  start: "Transactions are managed for you; remove START TRANSACTION.",
  commit: "Transactions are managed for you; remove COMMIT.",
  end: "Transactions are managed for you; remove END.",
  rollback: "Transactions are managed for you; remove ROLLBACK.",
  abort: "Transactions are managed for you; remove ABORT.",
  savepoint: "Savepoints are not available here.",
  release: "Savepoints are not available here.",
  prepare: "Prepared statements are not available here.",
  execute: "Prepared statements are not available here.",
  deallocate: "Prepared statements are not available here.",
  set: "Session settings (SET) are not available here.",
  reset: "Session settings (RESET) are not available here.",
  copy: "COPY is not available here.",
  do: "Anonymous code blocks (DO) are not available here.",
  call: "Procedures (CALL) are not available here.",
  load: "LOAD is not available here.",
  vacuum: "VACUUM is not available here.",
  checkpoint: "CHECKPOINT is not available here.",
  listen: "LISTEN/NOTIFY is not available here.",
  notify: "LISTEN/NOTIFY is not available here.",
  unlisten: "LISTEN/NOTIFY is not available here.",
  discard: "DISCARD is not available here.",
  declare: "Cursors are not available here.",
  fetch: "Cursors are not available here.",
  move: "Cursors are not available here.",
  close: "Cursors are not available here.",
  grant: "Permissions are not part of this exercise.",
  revoke: "Permissions are not part of this exercise.",
  reindex: "REINDEX is not available here.",
  cluster: "CLUSTER is not available here.",
  security: "SECURITY LABEL is not available here.",
  import: "IMPORT is not available here.",
};

/** Object kinds that CREATE/ALTER/DROP may not touch. */
const FORBIDDEN_OBJECTS = new Set([
  "extension",
  "database",
  "role",
  "user",
  "group",
  "function",
  "procedure",
  "trigger",
  "event",
  "language",
  "server",
  "foreign",
  "system",
  "tablespace",
  "subscription",
  "publication",
  "policy",
  "rule",
  "aggregate",
  "operator",
  "cast",
  "conversion",
  "transform",
  "access",
]);

/** Server functions that read files, sleep, signal backends or change settings. */
const FORBIDDEN_FUNCTIONS = new Set([
  "pg_read_file",
  "pg_read_binary_file",
  "pg_ls_dir",
  "pg_stat_file",
  "pg_ls_logdir",
  "pg_ls_waldir",
  "pg_ls_tmpdir",
  "lo_import",
  "lo_export",
  "lo_from_bytea",
  "lo_put",
  "pg_sleep",
  "pg_sleep_for",
  "pg_sleep_until",
  "pg_terminate_backend",
  "pg_cancel_backend",
  "pg_reload_conf",
  "pg_rotate_logfile",
  "pg_promote",
  "set_config",
  "dblink",
  "dblink_exec",
  "pg_advisory_lock",
  "pg_advisory_xact_lock",
  "pg_switch_wal",
  "pg_create_restore_point",
  "query_to_xml",
  "pg_file_write",
]);

const QUERY_STARTS = new Set(["select", "with", "values", "table"]);
const MUTATION_STARTS = new Set([
  "insert",
  "update",
  "delete",
  "merge",
  "select",
  "with",
  "values",
  "table",
  "create",
  "alter",
  "drop",
  "truncate",
  "comment",
]);

export type PolicyOptions = {
  mode: SqlMode | "playground";
};

/**
 * Checks learner SQL before it runs. "query" problems take exactly one
 * read statement; "mutation" problems take up to MAX_STATEMENTS data or schema
 * changes; the playground allows anything the sandbox can survive.
 */
export function checkPolicy(sql: string, opts: PolicyOptions): PolicyResult {
  if (sql.length > MAX_SQL_LENGTH) return { ok: false, error: `Query is too long (max ${MAX_SQL_LENGTH} characters).` };
  const statements = splitStatements(sql);
  if (statements.length === 0) return { ok: false, error: "Write a SQL statement first." };
  const maxStatements = opts.mode === "playground" ? 200 : MAX_STATEMENTS;
  if (statements.length > maxStatements) return { ok: false, error: `Too many statements (max ${maxStatements}).` };

  if (opts.mode === "query" && statements.length > 1) {
    return {
      ok: false,
      error: "This problem expects a single query. Remove the extra statements (or combine them with a CTE).",
      offset: statements[1].start,
    };
  }

  for (const st of statements) {
    const [first, second, third] = st.words;
    if (!first) continue;

    // The playground is a private, persistent in-browser database: transactions,
    // SET and the like only affect the learner's own tab. Only refuse functions.
    if (opts.mode === "playground") {
      const fn = st.words.find((w) => FORBIDDEN_FUNCTIONS.has(w));
      if (fn) return { ok: false, error: `${fn}() is not available here.`, offset: wordOffset(st, fn) };
      if (first === "copy") return { ok: false, error: "COPY is not available; use Import CSV instead.", offset: st.start };
      continue;
    }

    const forbidden = FORBIDDEN_FIRST_WORDS[first];
    if (forbidden) return { ok: false, error: forbidden, offset: st.start };
    if (first === "create" || first === "alter" || first === "drop") {
      const obj = second === "or" ? third === "replace" ? st.words[3] : third : second;
      const target = obj === "unique" ? "index" : obj;
      if (target && FORBIDDEN_OBJECTS.has(target)) {
        return { ok: false, error: `${first.toUpperCase()} ${target.toUpperCase()} is not available here.`, offset: st.start };
      }
    }
    const fn = st.words.find((w) => FORBIDDEN_FUNCTIONS.has(w));
    if (fn) return { ok: false, error: `${fn}() is not available here.`, offset: wordOffset(st, fn) };
    if (first === "explain") {
      return { ok: false, error: "Use the Plan tab to see EXPLAIN output.", offset: st.start };
    }

    if (opts.mode === "query" && !QUERY_STARTS.has(first)) {
      return {
        ok: false,
        error: `This problem asks for a query (SELECT or WITH), not ${first.toUpperCase()}.`,
        offset: st.start,
      };
    }
    if (opts.mode === "mutation" && !MUTATION_STARTS.has(first)) {
      return { ok: false, error: `${first.toUpperCase()} is not supported in this exercise.`, offset: st.start };
    }
  }
  return { ok: true, statements };
}

/** Offset of a (lower-cased) word inside a statement, for pointing the editor at it. */
function wordOffset(st: Statement, word: string): number {
  const m = new RegExp(`\\b${word}\\b`, "i").exec(st.text);
  return m ? st.start + m.index : st.start;
}

/** 1-based line and column of a character offset, for editor markers. */
export function lineColAt(sql: string, offset: number): { line: number; column: number } {
  let line = 1;
  let col = 1;
  for (let i = 0; i < Math.min(offset, sql.length); i++) {
    if (sql[i] === "\n") {
      line++;
      col = 1;
    } else col++;
  }
  return { line, column: col };
}

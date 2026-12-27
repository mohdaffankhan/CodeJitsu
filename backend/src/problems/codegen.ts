/**
 * Turns a language-neutral problem signature into
 *  - starter code (what the student sees in the editor), and
 *  - a runnable program: the student's code plus a hidden driver that parses the
 *    JSON test input, calls the function and prints the result as canonical JSON.
 *
 * Every driver serialises results identically (compact JSON, doubles with 5
 * decimals, trees as level-order arrays, optional order normalisation), so a
 * single expected output per test works for all four languages.
 *
 * The student's code is placed first wherever the language allows it, so
 * compiler and runtime line numbers point at their code. Where a header line is
 * unavoidable (Python, Java) the offset is reported and `remapLineNumbers`
 * corrects error output.
 */
import type { CompareMode, DesignSignature, FunctionSignature, Method, Param, ReturnType, Signature, ValueType } from "./signature";

export type CodeLanguage = "PYTHON" | "JAVASCRIPT" | "JAVA" | "CPP";
export const CODE_LANGUAGES: CodeLanguage[] = ["PYTHON", "JAVASCRIPT", "JAVA", "CPP"];

// ─── Type mapping ──────────────────────────────────────────────────────────

const PY_TYPES: Record<ReturnType, string> = {
  int: "int", long: "int", double: "float", bool: "bool", string: "str", char: "str",
  "int[]": "List[int]", "string[]": "List[str]", "char[]": "List[str]", "bool[]": "List[bool]",
  "int[][]": "List[List[int]]", "string[][]": "List[List[str]]", "char[][]": "List[List[str]]",
  "list<int>": "List[int]", "list<string>": "List[str]",
  "list<list<int>>": "List[List[int]]", "list<list<string>>": "List[List[str]]",
  ListNode: "Optional[ListNode]", TreeNode: "Optional[TreeNode]", "ListNode[]": "List[Optional[ListNode]]",
  void: "None",
};

const JS_TYPES: Record<ReturnType, string> = {
  int: "number", long: "number", double: "number", bool: "boolean", string: "string", char: "character",
  "int[]": "number[]", "string[]": "string[]", "char[]": "character[]", "bool[]": "boolean[]",
  "int[][]": "number[][]", "string[][]": "string[][]", "char[][]": "character[][]",
  "list<int>": "number[]", "list<string>": "string[]",
  "list<list<int>>": "number[][]", "list<list<string>>": "string[][]",
  ListNode: "ListNode", TreeNode: "TreeNode", "ListNode[]": "ListNode[]",
  void: "void",
};

const JAVA_TYPES: Record<ReturnType, string> = {
  int: "int", long: "long", double: "double", bool: "boolean", string: "String", char: "char",
  "int[]": "int[]", "string[]": "String[]", "char[]": "char[]", "bool[]": "boolean[]",
  "int[][]": "int[][]", "string[][]": "String[][]", "char[][]": "char[][]",
  "list<int>": "List<Integer>", "list<string>": "List<String>",
  "list<list<int>>": "List<List<Integer>>", "list<list<string>>": "List<List<String>>",
  ListNode: "ListNode", TreeNode: "TreeNode", "ListNode[]": "ListNode[]",
  void: "void",
};

const CPP_TYPES: Record<ReturnType, string> = {
  int: "int", long: "long long", double: "double", bool: "bool", string: "string", char: "char",
  "int[]": "vector<int>", "string[]": "vector<string>", "char[]": "vector<char>", "bool[]": "vector<bool>",
  "int[][]": "vector<vector<int>>", "string[][]": "vector<vector<string>>", "char[][]": "vector<vector<char>>",
  "list<int>": "vector<int>", "list<string>": "vector<string>",
  "list<list<int>>": "vector<vector<int>>", "list<list<string>>": "vector<vector<string>>",
  ListNode: "ListNode*", TreeNode: "TreeNode*", "ListNode[]": "vector<ListNode*>",
  void: "void",
};

/** Driver-side parse helper for each type (same names in the Java and C++ drivers). */
const JAVA_PARSERS: Record<ValueType, string> = {
  int: "toInt", long: "toLong", double: "toDouble", bool: "toBool", string: "toStr", char: "toChar",
  "int[]": "toIntArr", "string[]": "toStrArr", "char[]": "toCharArr", "bool[]": "toBoolArr",
  "int[][]": "toIntMat", "string[][]": "toStrMat", "char[][]": "toCharMat",
  "list<int>": "toIntList", "list<string>": "toStrList",
  "list<list<int>>": "toIntListList", "list<list<string>>": "toStrListList",
  ListNode: "toListNode", TreeNode: "toTreeNode", "ListNode[]": "toListNodeArr",
};

const CPP_PARSERS: Record<ValueType, string> = {
  int: "toInt", long: "toLong", double: "toDouble", bool: "toBool", string: "toStr", char: "toChar",
  "int[]": "toIntVec", "string[]": "toStrVec", "char[]": "toCharVec", "bool[]": "toBoolVec",
  "int[][]": "toIntMat", "string[][]": "toStrMat", "char[][]": "toCharMat",
  "list<int>": "toIntVec", "list<string>": "toStrVec",
  "list<list<int>>": "toIntMat", "list<list<string>>": "toStrMat",
  ListNode: "toList", TreeNode: "toTree", "ListNode[]": "toListVec",
};

const isVector = (t: ValueType) => CPP_TYPES[t].startsWith("vector");
const usesNode = (sig: Signature, node: "ListNode" | "TreeNode") =>
  JSON.stringify(sig).includes(`"${node}`);

function allMethods(sig: DesignSignature): Method[] {
  return sig.methods;
}

// ─── Starter code ──────────────────────────────────────────────────────────

const NODE_DOCS: Record<CodeLanguage, { ListNode: string; TreeNode: string }> = {
  PYTHON: {
    ListNode: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\n",
    TreeNode: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\n",
  },
  JAVASCRIPT: {
    ListNode: "/**\n * Definition for singly-linked list.\n * function ListNode(val, next) {\n *     this.val = (val===undefined ? 0 : val)\n *     this.next = (next===undefined ? null : next)\n * }\n */\n",
    TreeNode: "/**\n * Definition for a binary tree node.\n * function TreeNode(val, left, right) {\n *     this.val = (val===undefined ? 0 : val)\n *     this.left = (left===undefined ? null : left)\n *     this.right = (right===undefined ? null : right)\n * }\n */\n",
  },
  JAVA: {
    ListNode: "/**\n * Definition for singly-linked list.\n * class ListNode {\n *     int val;\n *     ListNode next;\n *     ListNode() {}\n *     ListNode(int val) { this.val = val; }\n *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }\n * }\n */\n",
    TreeNode: "/**\n * Definition for a binary tree node.\n * class TreeNode {\n *     int val;\n *     TreeNode left;\n *     TreeNode right;\n *     TreeNode() {}\n *     TreeNode(int val) { this.val = val; }\n *     TreeNode(int val, TreeNode left, TreeNode right) {\n *         this.val = val;\n *         this.left = left;\n *         this.right = right;\n *     }\n * }\n */\n",
  },
  CPP: {
    ListNode: "/**\n * Definition for singly-linked list.\n * struct ListNode {\n *     int val;\n *     ListNode *next;\n *     ListNode() : val(0), next(nullptr) {}\n *     ListNode(int x) : val(x), next(nullptr) {}\n *     ListNode(int x, ListNode *next) : val(x), next(next) {}\n * };\n */\n",
    TreeNode: "/**\n * Definition for a binary tree node.\n * struct TreeNode {\n *     int val;\n *     TreeNode *left;\n *     TreeNode *right;\n *     TreeNode() : val(0), left(nullptr), right(nullptr) {}\n *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}\n *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}\n * };\n */\n",
  },
};

function nodeDocs(sig: Signature, lang: CodeLanguage): string {
  let out = "";
  if (usesNode(sig, "ListNode")) out += NODE_DOCS[lang].ListNode;
  if (usesNode(sig, "TreeNode")) out += NODE_DOCS[lang].TreeNode;
  return out;
}

const pyParams = (ps: Param[]) => ["self", ...ps.map((p) => `${p.name}: ${PY_TYPES[p.type]}`)].join(", ");
const javaParams = (ps: Param[]) => ps.map((p) => `${JAVA_TYPES[p.type]} ${p.name}`).join(", ");
const cppParams = (ps: Param[]) =>
  ps.map((p) => `${CPP_TYPES[p.type]}${isVector(p.type) ? "&" : ""} ${p.name}`).join(", ");
const jsDoc = (ps: Param[], ret: ReturnType, indent = "") =>
  [
    `${indent}/**`,
    ...ps.map((p) => `${indent} * @param {${JS_TYPES[p.type]}} ${p.name}`),
    ...(ret === "void" ? [] : [`${indent} * @return {${JS_TYPES[ret]}}`]),
    `${indent} */`,
  ].join("\n");

function starterFunction(sig: FunctionSignature, lang: CodeLanguage): string {
  const docs = nodeDocs(sig, lang);
  const inPlace = sig.returns === "void" ? ` Modify ${sig.output} in place; do not return anything.` : "";
  switch (lang) {
    case "PYTHON":
      return `${docs}class Solution:\n    def ${sig.name}(${pyParams(sig.params)}) -> ${PY_TYPES[sig.returns]}:\n        ${inPlace ? `"""${inPlace.trim()}"""\n        ` : ""}pass\n`;
    case "JAVASCRIPT":
      return `${docs}${jsDoc(sig.params, sig.returns)}\nfunction ${sig.name}(${sig.params.map((p) => p.name).join(", ")}) {\n    ${inPlace ? `//${inPlace}\n    ` : ""}\n};\n`;
    case "JAVA":
      return `${docs}class Solution {\n    public ${JAVA_TYPES[sig.returns]} ${sig.name}(${javaParams(sig.params)}) {\n        ${inPlace ? `//${inPlace}\n        ` : ""}\n    }\n}\n`;
    case "CPP":
      return `${docs}class Solution {\npublic:\n    ${CPP_TYPES[sig.returns]} ${sig.name}(${cppParams(sig.params)}) {\n        ${inPlace ? `//${inPlace}\n        ` : ""}\n    }\n};\n`;
  }
}

function starterDesign(sig: DesignSignature, lang: CodeLanguage): string {
  const docs = nodeDocs(sig, lang);
  const c = sig.className;
  switch (lang) {
    case "PYTHON":
      return (
        `${docs}class ${c}:\n\n    def __init__(${pyParams(sig.constructorParams)}):\n        pass\n` +
        allMethods(sig)
          .map((m) => `\n    def ${m.name}(${pyParams(m.params)}) -> ${PY_TYPES[m.returns]}:\n        pass\n`)
          .join("")
      );
    case "JAVASCRIPT":
      return (
        `${docs}class ${c} {\n${jsDoc(sig.constructorParams, "void", "    ")}\n    constructor(${sig.constructorParams.map((p) => p.name).join(", ")}) {\n\n    }\n` +
        allMethods(sig)
          .map((m) => `\n${jsDoc(m.params, m.returns, "    ")}\n    ${m.name}(${m.params.map((p) => p.name).join(", ")}) {\n\n    }\n`)
          .join("") +
        "}\n"
      );
    case "JAVA":
      return (
        `${docs}class ${c} {\n\n    public ${c}(${javaParams(sig.constructorParams)}) {\n\n    }\n` +
        allMethods(sig)
          .map((m) => `\n    public ${JAVA_TYPES[m.returns]} ${m.name}(${javaParams(m.params)}) {\n\n    }\n`)
          .join("") +
        "}\n"
      );
    case "CPP":
      return (
        `${docs}class ${c} {\npublic:\n    ${c}(${cppParams(sig.constructorParams)}) {\n\n    }\n` +
        allMethods(sig)
          .map((m) => `\n    ${CPP_TYPES[m.returns]} ${m.name}(${cppParams(m.params)}) {\n\n    }\n`)
          .join("") +
        "};\n"
      );
  }
}

export function starterCode(sig: Signature, lang: CodeLanguage): string {
  return sig.kind === "function" ? starterFunction(sig, lang) : starterDesign(sig, lang);
}

// ─── Python driver ─────────────────────────────────────────────────────────

const PY_HEADER =
  "from __future__ import annotations; import sys, json, math, heapq, bisect, collections, itertools, functools, string, re; " +
  "from typing import *; from collections import *; from heapq import *; from bisect import *; from functools import *; from itertools import *";

const PY_RUNTIME = String.raw`
import json as _cj_json, sys as _cj_sys, collections as _cj_col
if "ListNode" not in globals():
    class ListNode:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next
if "TreeNode" not in globals():
    class TreeNode:
        def __init__(self, val=0, left=None, right=None):
            self.val = val
            self.left = left
            self.right = right

def _cj_list(a):
    d = ListNode(0)
    c = d
    for v in a:
        c.next = ListNode(v)
        c = c.next
    return d.next

def _cj_tree(a):
    if not a or a[0] is None:
        return None
    root = TreeNode(a[0])
    q = _cj_col.deque([root])
    i = 1
    while q and i < len(a):
        n = q.popleft()
        if i < len(a) and a[i] is not None:
            n.left = TreeNode(a[i])
            q.append(n.left)
        i += 1
        if i < len(a) and a[i] is not None:
            n.right = TreeNode(a[i])
            q.append(n.right)
        i += 1
    return root

def _cj_in(v, t):
    if t == "ListNode":
        return _cj_list(v)
    if t == "TreeNode":
        return _cj_tree(v)
    if t == "ListNode[]":
        return [_cj_list(x) for x in v]
    if t == "double":
        return float(v)
    return v

def _cj_ser(v, t=""):
    if t == "ListNode":
        out = []
        while v is not None and len(out) < 100000:
            out.append(v.val)
            v = v.next
        return _cj_ser(out)
    if t == "TreeNode":
        out = []
        q = _cj_col.deque([v])
        while q and len(out) < 200000:
            n = q.popleft()
            if n is None:
                out.append(None)
                continue
            out.append(n.val)
            q.append(n.left)
            q.append(n.right)
        while out and out[-1] is None:
            out.pop()
        return _cj_ser(out)
    if v is None:
        return "null"
    if t == "double":
        return "%.5f" % v
    if t == "bool" or isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, int):
        return str(v)
    if isinstance(v, float):
        return "%.5f" % v
    if isinstance(v, str):
        return _cj_json.dumps(v)
    if isinstance(v, (list, tuple)):
        return "[" + ",".join(_cj_ser(x) for x in v) + "]"
    return _cj_json.dumps(v)

def _cj_out(v, t, mode):
    if mode == "exact" or v is None:
        return _cj_ser(v, t)
    items = list(v)
    if mode == "sorted_nested":
        items = [sorted(x) for x in items]
    return "[" + ",".join(sorted(_cj_ser(x) for x in items)) + "]"

def _cj_lines():
    return [l for l in _cj_sys.stdin.read().split("\n") if l.strip()]
`;

function pythonProgram(sig: Signature, code: string): string {
  // A __future__ import is only legal on the first line, which the header owns.
  const body = code.replace(/^[ \t]*from __future__ import [^\n]*$/gm, "");
  let main: string;
  if (sig.kind === "function") {
    const args = sig.params.map((p, i) => `    _a${i} = _cj_in(_cj_json.loads(_l[${i}]), "${p.type}")`).join("\n");
    const call = `Solution().${sig.name}(${sig.params.map((_, i) => `_a${i}`).join(", ")})`;
    if (sig.returns === "void") {
      const k = sig.params.findIndex((p) => p.name === sig.output);
      main = `${args}\n    ${call}\n    print(_cj_out(_a${k}, "${sig.params[k].type}", "${sig.compare}"))`;
    } else {
      main = `${args}\n    _r = ${call}\n    print(_cj_out(_r, "${sig.returns}", "${sig.compare}"))`;
    }
    main = `def _cj_main():\n    _l = _cj_lines()\n${main}\n`;
  } else {
    const table = Object.fromEntries(sig.methods.map((m) => [m.name, [m.params.map((p) => p.type), m.returns]]));
    main = `def _cj_main():
    _l = _cj_lines()
    _ops = _cj_json.loads(_l[0])
    _args = _cj_json.loads(_l[1])
    _sig = ${JSON.stringify(table)}
    _ctor = ${JSON.stringify(sig.constructorParams.map((p) => p.type))}
    _out = []
    _obj = None
    for _op, _a in zip(_ops, _args):
        if _op == "${sig.className}":
            _obj = ${sig.className}(*[_cj_in(v, t) for v, t in zip(_a, _ctor)])
            _out.append("null")
        else:
            _pt, _rt = _sig[_op]
            _r = getattr(_obj, _op)(*[_cj_in(v, t) for v, t in zip(_a, _pt)])
            _out.append("null" if _rt == "void" else _cj_ser(_r, _rt))
    print("[" + ",".join(_out) + "]")
`;
  }
  return `${PY_HEADER}\n${body}\n${PY_RUNTIME}\n${main}\n_cj_main()\n`;
}

// ─── JavaScript driver ─────────────────────────────────────────────────────

/** Defines ListNode/TreeNode/priority queues only if the student did not. */
const JS_RUNTIME = String.raw`
  if (typeof ListNode === "undefined") globalThis.ListNode = function ListNode(val, next) { this.val = val === undefined ? 0 : val; this.next = next === undefined ? null : next; };
  if (typeof TreeNode === "undefined") globalThis.TreeNode = function TreeNode(val, left, right) { this.val = val === undefined ? 0 : val; this.left = left === undefined ? null : left; this.right = right === undefined ? null : right; };
  if (typeof PriorityQueue === "undefined") {
    class CjHeap {
      constructor(compare) { this._c = compare || ((a, b) => (a < b ? -1 : a > b ? 1 : 0)); this._h = []; }
      size() { return this._h.length; }
      isEmpty() { return this._h.length === 0; }
      front() { return this._h.length ? this._h[0] : null; }
      toArray() { return this._h.slice().sort(this._c); }
      enqueue(x) { const h = this._h; h.push(x); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (this._c(h[i], h[p]) >= 0) break; [h[i], h[p]] = [h[p], h[i]]; i = p; } return this; }
      dequeue() { const h = this._h; if (!h.length) return null; const top = h[0]; const last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && this._c(h[l], h[m]) < 0) m = l; if (r < h.length && this._c(h[r], h[m]) < 0) m = r; if (m === i) break; [h[i], h[m]] = [h[m], h[i]]; i = m; } } return top; }
      push(x) { return this.enqueue(x); }
      pop() { return this.dequeue(); }
    }
    const keyed = (get, sign) => (a, b) => { const x = get ? get(a) : a, y = get ? get(b) : b; return sign * (x < y ? -1 : x > y ? 1 : 0); };
    globalThis.PriorityQueue = CjHeap;
    globalThis.MinPriorityQueue = class extends CjHeap { constructor(get) { super(keyed(get, 1)); } };
    globalThis.MaxPriorityQueue = class extends CjHeap { constructor(get) { super(keyed(get, -1)); } };
  }
  const toList = (a) => { const d = new ListNode(0); let c = d; for (const v of a) { c.next = new ListNode(v); c = c.next; } return d.next; };
  const toTree = (a) => {
    if (!a.length || a[0] === null) return null;
    const root = new TreeNode(a[0]); const q = [root]; let head = 0, i = 1;
    while (head < q.length && i < a.length) {
      const n = q[head++];
      if (i < a.length && a[i] !== null) { n.left = new TreeNode(a[i]); q.push(n.left); } i++;
      if (i < a.length && a[i] !== null) { n.right = new TreeNode(a[i]); q.push(n.right); } i++;
    }
    return root;
  };
  const conv = (v, t) => (t === "ListNode" ? toList(v) : t === "TreeNode" ? toTree(v) : t === "ListNode[]" ? v.map(toList) : v);
  const ser = (v, t) => {
    if (t === "ListNode") { const out = []; while (v && out.length < 100000) { out.push(v.val); v = v.next; } return ser(out); }
    if (t === "TreeNode") {
      const out = []; const q = [v]; let head = 0;
      while (head < q.length && out.length < 200000) { const n = q[head++]; if (!n) { out.push(null); continue; } out.push(n.val); q.push(n.left || null, n.right || null); }
      while (out.length && out[out.length - 1] === null) out.pop();
      return ser(out);
    }
    if (v === null || v === undefined) return "null";
    if (t === "double") return Number(v).toFixed(5);
    if (t === "bool" || typeof v === "boolean") return v ? "true" : "false";
    if (typeof v === "number") return Number.isInteger(v) ? String(v) : v.toFixed(5);
    if (typeof v === "bigint") return v.toString();
    if (typeof v === "string") return JSON.stringify(v);
    if (Array.isArray(v) || ArrayBuffer.isView(v)) return "[" + Array.from(v, (x) => ser(x)).join(",") + "]";
    return JSON.stringify(v);
  };
  const cmp = (a, b) => (typeof a === "number" && typeof b === "number" ? a - b : a < b ? -1 : a > b ? 1 : 0);
  const out = (v, t, mode) => {
    if (mode === "exact" || v === null || v === undefined) return ser(v, t);
    let items = Array.from(v);
    if (mode === "sorted_nested") items = items.map((x) => Array.from(x).sort(cmp));
    const parts = items.map((x) => ser(x));
    parts.sort();
    return "[" + parts.join(",") + "]";
  };
  const lines = require("fs").readFileSync(0, "utf8").split("\n").filter((l) => l.trim());
`;

function javascriptProgram(sig: Signature, code: string): string {
  let main: string;
  if (sig.kind === "function") {
    const args = sig.params.map((p, i) => `  const a${i} = conv(JSON.parse(lines[${i}]), "${p.type}");`).join("\n");
    const call = `${sig.name}(${sig.params.map((_, i) => `a${i}`).join(", ")})`;
    if (sig.returns === "void") {
      const k = sig.params.findIndex((p) => p.name === sig.output);
      main = `${args}\n  ${call};\n  console.log(out(a${k}, "${sig.params[k].type}", "${sig.compare}"));`;
    } else {
      main = `${args}\n  const r = ${call};\n  console.log(out(r, "${sig.returns}", "${sig.compare}"));`;
    }
  } else {
    const table = Object.fromEntries(sig.methods.map((m) => [m.name, [m.params.map((p) => p.type), m.returns]]));
    main = `  const ops = JSON.parse(lines[0]), args = JSON.parse(lines[1]);
  const sig = ${JSON.stringify(table)}, ctor = ${JSON.stringify(sig.constructorParams.map((p) => p.type))};
  const res = []; let obj = null;
  for (let i = 0; i < ops.length; i++) {
    const a = args[i];
    if (ops[i] === "${sig.className}") { obj = new ${sig.className}(...a.map((v, k) => conv(v, ctor[k]))); res.push("null"); continue; }
    const [pt, rt] = sig[ops[i]];
    const r = obj[ops[i]](...a.map((v, k) => conv(v, pt[k])));
    res.push(rt === "void" ? "null" : ser(r, rt));
  }
  console.log("[" + res.join(",") + "]");`;
  }
  return `${code}\n;(() => {${JS_RUNTIME}\n${main}\n})();\n`;
}

// ─── Java driver ───────────────────────────────────────────────────────────

const JAVA_HEADER = "import java.util.*; import java.util.function.*; import java.util.stream.*; import java.io.*; import java.math.*;";

const JAVA_NODES = {
  ListNode: "class ListNode { int val; ListNode next; ListNode() {} ListNode(int val) { this.val = val; } ListNode(int val, ListNode next) { this.val = val; this.next = next; } }",
  TreeNode: "class TreeNode { int val; TreeNode left; TreeNode right; TreeNode() {} TreeNode(int val) { this.val = val; } TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; } }",
};

const JAVA_RUNTIME = String.raw`
  static com.google.gson.JsonElement parse(String s) { return com.google.gson.JsonParser.parseString(s); }
  static com.google.gson.JsonArray arr(com.google.gson.JsonElement e) { return e.getAsJsonArray(); }
  static int toInt(com.google.gson.JsonElement e) { return e.getAsInt(); }
  static long toLong(com.google.gson.JsonElement e) { return e.getAsLong(); }
  static double toDouble(com.google.gson.JsonElement e) { return e.getAsDouble(); }
  static boolean toBool(com.google.gson.JsonElement e) { return e.getAsBoolean(); }
  static String toStr(com.google.gson.JsonElement e) { return e.getAsString(); }
  static char toChar(com.google.gson.JsonElement e) { String s = e.getAsString(); return s.isEmpty() ? '\0' : s.charAt(0); }
  static int[] toIntArr(com.google.gson.JsonElement e) { com.google.gson.JsonArray a = arr(e); int[] r = new int[a.size()]; for (int i = 0; i < r.length; i++) r[i] = a.get(i).getAsInt(); return r; }
  static boolean[] toBoolArr(com.google.gson.JsonElement e) { com.google.gson.JsonArray a = arr(e); boolean[] r = new boolean[a.size()]; for (int i = 0; i < r.length; i++) r[i] = a.get(i).getAsBoolean(); return r; }
  static String[] toStrArr(com.google.gson.JsonElement e) { com.google.gson.JsonArray a = arr(e); String[] r = new String[a.size()]; for (int i = 0; i < r.length; i++) r[i] = a.get(i).getAsString(); return r; }
  static char[] toCharArr(com.google.gson.JsonElement e) { com.google.gson.JsonArray a = arr(e); char[] r = new char[a.size()]; for (int i = 0; i < r.length; i++) r[i] = toChar(a.get(i)); return r; }
  static int[][] toIntMat(com.google.gson.JsonElement e) { com.google.gson.JsonArray a = arr(e); int[][] r = new int[a.size()][]; for (int i = 0; i < r.length; i++) r[i] = toIntArr(a.get(i)); return r; }
  static String[][] toStrMat(com.google.gson.JsonElement e) { com.google.gson.JsonArray a = arr(e); String[][] r = new String[a.size()][]; for (int i = 0; i < r.length; i++) r[i] = toStrArr(a.get(i)); return r; }
  static char[][] toCharMat(com.google.gson.JsonElement e) { com.google.gson.JsonArray a = arr(e); char[][] r = new char[a.size()][]; for (int i = 0; i < r.length; i++) r[i] = toCharArr(a.get(i)); return r; }
  static List<Integer> toIntList(com.google.gson.JsonElement e) { List<Integer> r = new ArrayList<>(); for (com.google.gson.JsonElement x : arr(e)) r.add(x.getAsInt()); return r; }
  static List<String> toStrList(com.google.gson.JsonElement e) { List<String> r = new ArrayList<>(); for (com.google.gson.JsonElement x : arr(e)) r.add(x.getAsString()); return r; }
  static List<List<Integer>> toIntListList(com.google.gson.JsonElement e) { List<List<Integer>> r = new ArrayList<>(); for (com.google.gson.JsonElement x : arr(e)) r.add(toIntList(x)); return r; }
  static List<List<String>> toStrListList(com.google.gson.JsonElement e) { List<List<String>> r = new ArrayList<>(); for (com.google.gson.JsonElement x : arr(e)) r.add(toStrList(x)); return r; }
  static ListNode toListNode(com.google.gson.JsonElement e) { ListNode d = new ListNode(0), c = d; for (com.google.gson.JsonElement x : arr(e)) { c.next = new ListNode(x.getAsInt()); c = c.next; } return d.next; }
  static ListNode[] toListNodeArr(com.google.gson.JsonElement e) { com.google.gson.JsonArray a = arr(e); ListNode[] r = new ListNode[a.size()]; for (int i = 0; i < r.length; i++) r[i] = toListNode(a.get(i)); return r; }
  static TreeNode toTreeNode(com.google.gson.JsonElement e) {
    com.google.gson.JsonArray a = arr(e);
    if (a.size() == 0 || a.get(0).isJsonNull()) return null;
    TreeNode root = new TreeNode(a.get(0).getAsInt());
    ArrayDeque<TreeNode> q = new ArrayDeque<>(); q.add(root); int i = 1;
    while (!q.isEmpty() && i < a.size()) {
      TreeNode n = q.poll();
      if (i < a.size() && !a.get(i).isJsonNull()) { n.left = new TreeNode(a.get(i).getAsInt()); q.add(n.left); } i++;
      if (i < a.size() && !a.get(i).isJsonNull()) { n.right = new TreeNode(a.get(i).getAsInt()); q.add(n.right); } i++;
    }
    return root;
  }
  static String q(String s) {
    StringBuilder b = new StringBuilder("\"");
    for (char c : s.toCharArray()) {
      switch (c) {
        case '"': b.append("\\\""); break;
        case '\\': b.append("\\\\"); break;
        case '\n': b.append("\\n"); break;
        case '\r': b.append("\\r"); break;
        case '\t': b.append("\\t"); break;
        case '\b': b.append("\\b"); break;
        case '\f': b.append("\\f"); break;
        default: if (c < 0x20) b.append(String.format("\\u%04x", (int) c)); else b.append(c);
      }
    }
    return b.append('"').toString();
  }
  static List<Object> items(Object o) {
    List<Object> r = new ArrayList<>();
    if (o == null) return r;
    if (o instanceof int[]) for (int x : (int[]) o) r.add(x);
    else if (o instanceof long[]) for (long x : (long[]) o) r.add(x);
    else if (o instanceof double[]) for (double x : (double[]) o) r.add(x);
    else if (o instanceof boolean[]) for (boolean x : (boolean[]) o) r.add(x);
    else if (o instanceof char[]) for (char x : (char[]) o) r.add(x);
    else if (o instanceof Object[]) r.addAll(Arrays.asList((Object[]) o));
    else if (o instanceof Iterable) for (Object x : (Iterable<?>) o) r.add(x);
    return r;
  }
  static String join(List<String> parts) { return "[" + String.join(",", parts) + "]"; }
  static String ser(Object o) {
    if (o == null) return "null";
    if (o instanceof String) return q((String) o);
    if (o instanceof Character) return q(String.valueOf(o));
    if (o instanceof Boolean) return o.toString();
    if (o instanceof Double || o instanceof Float) return String.format(Locale.ROOT, "%.5f", ((Number) o).doubleValue());
    if (o instanceof Number) return o.toString();
    if (o instanceof ListNode) return ser(o, "ListNode");
    if (o instanceof TreeNode) return ser(o, "TreeNode");
    if (o instanceof int[] || o instanceof long[] || o instanceof double[] || o instanceof boolean[] || o instanceof char[] || o instanceof Object[] || o instanceof Iterable) { List<String> p = new ArrayList<>(); for (Object x : items(o)) p.add(ser(x)); return join(p); }
    return q(o.toString());
  }
  static String ser(Object o, String t) {
    if (t.equals("ListNode")) { List<String> p = new ArrayList<>(); ListNode n = (ListNode) o; while (n != null && p.size() < 100000) { p.add(String.valueOf(n.val)); n = n.next; } return join(p); }
    if (t.equals("TreeNode")) {
      List<String> p = new ArrayList<>(); LinkedList<TreeNode> dq = new LinkedList<>(); dq.add((TreeNode) o);
      while (!dq.isEmpty() && p.size() < 200000) { TreeNode n = dq.poll(); if (n == null) { p.add("null"); continue; } p.add(String.valueOf(n.val)); dq.add(n.left); dq.add(n.right); }
      while (!p.isEmpty() && p.get(p.size() - 1).equals("null")) p.remove(p.size() - 1);
      return join(p);
    }
    if (t.equals("double") && o instanceof Number) return String.format(Locale.ROOT, "%.5f", ((Number) o).doubleValue());
    return ser(o);
  }
  static final Comparator<Object> CMP = (a, b) -> (a instanceof Number && b instanceof Number)
      ? Double.compare(((Number) a).doubleValue(), ((Number) b).doubleValue())
      : String.valueOf(a).compareTo(String.valueOf(b));
  static String out(Object r, String t, String mode) {
    if (mode.equals("exact") || r == null) return ser(r, t);
    List<String> parts = new ArrayList<>();
    for (Object x : items(r)) {
      if (mode.equals("sorted_nested")) { List<Object> in = items(x); in.sort(CMP); parts.add(ser(in)); }
      else parts.add(ser(x));
    }
    Collections.sort(parts);
    return join(parts);
  }
  static List<String> lines() throws IOException {
    BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
    List<String> r = new ArrayList<>(); String s;
    while ((s = br.readLine()) != null) if (!s.trim().isEmpty()) r.add(s);
    return r;
  }
`;

function javaArgs(params: Param[], source: (i: number) => string): string[] {
  return params.map((p, i) => `${JAVA_PARSERS[p.type]}(${source(i)})`);
}

function javaProgram(sig: Signature, code: string): string {
  // Main.java may hold only one public class: the driver's.
  const body = code.replace(/\bpublic\s+(?=(?:final\s+|abstract\s+)?class\s)/g, "");
  const nodes = (["ListNode", "TreeNode"] as const)
    .filter((n) => !new RegExp(`\\bclass\\s+${n}\\b`).test(body))
    .map((n) => JAVA_NODES[n])
    .join("\n");

  let main: string;
  if (sig.kind === "function") {
    const decls = sig.params
      .map((p, i) => `    ${JAVA_TYPES[p.type]} a${i} = ${JAVA_PARSERS[p.type]}(parse(l.get(${i})));`)
      .join("\n");
    const call = `new Solution().${sig.name}(${sig.params.map((_, i) => `a${i}`).join(", ")})`;
    if (sig.returns === "void") {
      const k = sig.params.findIndex((p) => p.name === sig.output);
      main = `${decls}\n    ${call};\n    System.out.println(out(a${k}, "${sig.params[k].type}", "${sig.compare}"));`;
    } else {
      main = `${decls}\n    Object r = ${call};\n    System.out.println(out(r, "${sig.returns}", "${sig.compare}"));`;
    }
  } else {
    const ctorArgs = javaArgs(sig.constructorParams, (i) => `a.get(${i})`).join(", ");
    const cases = sig.methods
      .map((m) => {
        const call = `obj.${m.name}(${javaArgs(m.params, (i) => `a.get(${i})`).join(", ")})`;
        return m.returns === "void"
          ? `        case "${m.name}": ${call}; sb.add("null"); break;`
          : `        case "${m.name}": sb.add(ser(${call}, "${m.returns}")); break;`;
      })
      .join("\n");
    main = `    com.google.gson.JsonArray ops = arr(parse(l.get(0))), args = arr(parse(l.get(1)));
    List<String> sb = new ArrayList<>();
    ${sig.className} obj = null;
    for (int i = 0; i < ops.size(); i++) {
      com.google.gson.JsonArray a = arr(args.get(i));
      switch (ops.get(i).getAsString()) {
        case "${sig.className}": obj = new ${sig.className}(${ctorArgs}); sb.add("null"); break;
${cases}
        default: throw new RuntimeException("Unknown operation " + ops.get(i).getAsString());
      }
    }
    System.out.println(join(sb));`;
  }

  return `${JAVA_HEADER}\n${body}\n${nodes}\npublic class Main {${JAVA_RUNTIME}\n  public static void main(String[] __args) throws Exception {\n    List<String> l = lines();\n${main}\n  }\n}\n`;
}

// ─── C++ driver ────────────────────────────────────────────────────────────

const CPP_NODES = {
  ListNode: "struct ListNode { int val; ListNode *next; ListNode() : val(0), next(nullptr) {} ListNode(int x) : val(x), next(nullptr) {} ListNode(int x, ListNode *next) : val(x), next(next) {} };",
  TreeNode: "struct TreeNode { int val; TreeNode *left; TreeNode *right; TreeNode() : val(0), left(nullptr), right(nullptr) {} TreeNode(int x) : val(x), left(nullptr), right(nullptr) {} TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {} };",
};

/** A minimal JSON reader: arrays, numbers, strings, booleans and null are all tests need. */
const CPP_RUNTIME = String.raw`
namespace cj {
struct J { int t = 0; bool b = false; double n = 0; long long i = 0; string s; vector<J> a; };
struct Parser {
  const string& s; size_t p = 0;
  explicit Parser(const string& str) : s(str) {}
  void ws() { while (p < s.size() && isspace((unsigned char) s[p])) p++; }
  J parse() {
    ws(); J j;
    if (p >= s.size()) return j;
    char c = s[p];
    if (c == 'n') { p += 4; return j; }
    if (c == 't') { p += 4; j.t = 1; j.b = true; return j; }
    if (c == 'f') { p += 5; j.t = 1; return j; }
    if (c == '"') {
      j.t = 3; p++;
      while (p < s.size() && s[p] != '"') {
        if (s[p] == '\\' && p + 1 < s.size()) {
          char e = s[p + 1]; p += 2;
          if (e == 'n') j.s += '\n'; else if (e == 't') j.s += '\t'; else if (e == 'r') j.s += '\r';
          else if (e == 'b') j.s += '\b'; else if (e == 'f') j.s += '\f';
          else if (e == 'u') { j.s += (char) stoi(s.substr(p, 4), nullptr, 16); p += 4; }
          else j.s += e;
        } else j.s += s[p++];
      }
      p++; return j;
    }
    if (c == '[') {
      j.t = 4; p++; ws();
      if (p < s.size() && s[p] == ']') { p++; return j; }
      while (p < s.size()) { j.a.push_back(parse()); ws(); if (p < s.size() && s[p] == ',') { p++; continue; } p++; break; }
      return j;
    }
    j.t = 2; size_t st = p;
    while (p < s.size() && (isdigit((unsigned char) s[p]) || s[p] == '-' || s[p] == '+' || s[p] == '.' || s[p] == 'e' || s[p] == 'E')) p++;
    string num = s.substr(st, p - st);
    j.n = stod(num);
    j.i = num.find_first_of(".eE") == string::npos ? stoll(num) : (long long) j.n;
    return j;
  }
};
J parse(const string& s) { Parser p(s); return p.parse(); }
int toInt(const J& j) { return (int) j.i; }
long long toLong(const J& j) { return j.i; }
double toDouble(const J& j) { return j.n; }
bool toBool(const J& j) { return j.b; }
string toStr(const J& j) { return j.s; }
char toChar(const J& j) { return j.s.empty() ? '\0' : j.s[0]; }
template <class T, class F> vector<T> vec(const J& j, F f) { vector<T> r; r.reserve(j.a.size()); for (const J& x : j.a) r.push_back(f(x)); return r; }
vector<int> toIntVec(const J& j) { return vec<int>(j, toInt); }
vector<bool> toBoolVec(const J& j) { vector<bool> r; for (const J& x : j.a) r.push_back(x.b); return r; }
vector<string> toStrVec(const J& j) { return vec<string>(j, toStr); }
vector<char> toCharVec(const J& j) { return vec<char>(j, toChar); }
vector<vector<int>> toIntMat(const J& j) { return vec<vector<int>>(j, toIntVec); }
vector<vector<string>> toStrMat(const J& j) { return vec<vector<string>>(j, toStrVec); }
vector<vector<char>> toCharMat(const J& j) { return vec<vector<char>>(j, toCharVec); }
#ifdef CJ_LIST
ListNode* toList(const J& j) { ListNode *head = nullptr, *tail = nullptr; for (const J& x : j.a) { ListNode* n = new ListNode((int) x.i); if (tail) tail->next = n; else head = n; tail = n; } return head; }
vector<ListNode*> toListVec(const J& j) { return vec<ListNode*>(j, toList); }
#endif
#ifdef CJ_TREE
TreeNode* toTree(const J& j) {
  if (j.a.empty() || j.a[0].t == 0) return nullptr;
  TreeNode* root = new TreeNode((int) j.a[0].i);
  deque<TreeNode*> q{root}; size_t i = 1;
  while (!q.empty() && i < j.a.size()) {
    TreeNode* n = q.front(); q.pop_front();
    if (i < j.a.size() && j.a[i].t != 0) { n->left = new TreeNode((int) j.a[i].i); q.push_back(n->left); } i++;
    if (i < j.a.size() && j.a[i].t != 0) { n->right = new TreeNode((int) j.a[i].i); q.push_back(n->right); } i++;
  }
  return root;
}
#endif
string q(const string& s) {
  string r = "\"";
  for (char c : s) {
    switch (c) {
      case '"': r += "\\\""; break;
      case '\\': r += "\\\\"; break;
      case '\n': r += "\\n"; break;
      case '\r': r += "\\r"; break;
      case '\t': r += "\\t"; break;
      case '\b': r += "\\b"; break;
      case '\f': r += "\\f"; break;
      default: if ((unsigned char) c < 0x20) { char buf[8]; snprintf(buf, sizeof buf, "\\u%04x", (unsigned char) c); r += buf; } else r += c;
    }
  }
  return r + "\"";
}
string join(const vector<string>& p) { string r = "["; for (size_t i = 0; i < p.size(); i++) { if (i) r += ","; r += p[i]; } return r + "]"; }
string ser(int v) { return to_string(v); }
string ser(long v) { return to_string(v); }
string ser(long long v) { return to_string(v); }
string ser(unsigned v) { return to_string(v); }
string ser(double v) { char b[64]; snprintf(b, sizeof b, "%.5f", v); return b; }
string ser(bool v) { return v ? "true" : "false"; }
string ser(char c) { return q(string(1, c)); }
string ser(const string& s) { return q(s); }
#ifdef CJ_LIST
string ser(ListNode* h) { vector<string> p; while (h && p.size() < 100000) { p.push_back(to_string(h->val)); h = h->next; } return join(p); }
#endif
#ifdef CJ_TREE
string ser(TreeNode* t) {
  vector<string> p; deque<TreeNode*> d{t};
  while (!d.empty() && p.size() < 200000) { TreeNode* n = d.front(); d.pop_front(); if (!n) { p.push_back("null"); continue; } p.push_back(to_string(n->val)); d.push_back(n->left); d.push_back(n->right); }
  while (!p.empty() && p.back() == "null") p.pop_back();
  return join(p);
}
#endif
template <class T> string ser(const vector<T>& v) { vector<string> p; for (size_t i = 0; i < v.size(); i++) p.push_back(ser(static_cast<T>(v[i]))); return join(p); }
template <class T> string sorted(const vector<T>& v) { vector<string> p; for (size_t i = 0; i < v.size(); i++) p.push_back(ser(static_cast<T>(v[i]))); sort(p.begin(), p.end()); return join(p); }
template <class T> string sortedNested(vector<vector<T>> v) { for (auto& x : v) sort(x.begin(), x.end()); return sorted(v); }
template <class T> string out(const T& v, const string& mode) { return ser(v); }
template <class T> string out(const vector<T>& v, const string& mode) { return mode == "sorted" ? sorted(v) : ser(v); }
template <class T> string out(const vector<vector<T>>& v, const string& mode) { return mode == "sorted_nested" ? sortedNested(v) : mode == "sorted" ? sorted(v) : ser(v); }
vector<string> lines() { vector<string> r; string s; while (getline(cin, s)) { bool blank = true; for (char c : s) if (!isspace((unsigned char) c)) { blank = false; break; } if (!blank) r.push_back(s); } return r; }
}  // namespace cj
`;

function cppArgs(params: Param[], source: (i: number) => string): string[] {
  return params.map((p, i) => `cj::${CPP_PARSERS[p.type]}(${source(i)})`);
}

function cppProgram(sig: Signature, code: string): string {
  const defines = [usesNode(sig, "ListNode") ? "#define CJ_LIST" : "", usesNode(sig, "TreeNode") ? "#define CJ_TREE" : ""]
    .filter(Boolean)
    .join("\n");
  const nodes = (["ListNode", "TreeNode"] as const)
    .filter((n) => usesNode(sig, n) || /\bListNode\b|\bTreeNode\b/.test(code))
    .filter((n) => !new RegExp(`\\b(struct|class)\\s+${n}\\s*\\{`).test(code))
    .map((n) => CPP_NODES[n])
    .join("\n");

  let main: string;
  if (sig.kind === "function") {
    const decls = sig.params
      .map((p, i) => `  ${CPP_TYPES[p.type]} a${i} = cj::${CPP_PARSERS[p.type]}(cj::parse(l[${i}]));`)
      .join("\n");
    const call = `Solution().${sig.name}(${sig.params.map((_, i) => `a${i}`).join(", ")})`;
    if (sig.returns === "void") {
      const k = sig.params.findIndex((p) => p.name === sig.output);
      main = `${decls}\n  ${call};\n  cout << cj::out(a${k}, "${sig.compare}") << "\\n";`;
    } else {
      main = `${decls}\n  auto r = ${call};\n  cout << cj::out(r, "${sig.compare}") << "\\n";`;
    }
  } else {
    const ctorArgs = cppArgs(sig.constructorParams, (i) => `a.a[${i}]`).join(", ");
    const branches = sig.methods
      .map((m) => {
        // Arguments are bound to locals first: methods may take vectors by reference.
        const binds = m.params.map((p, i) => `${CPP_TYPES[p.type]} p${i} = cj::${CPP_PARSERS[p.type]}(a.a[${i}]);`).join(" ");
        const call = `obj->${m.name}(${m.params.map((_, i) => `p${i}`).join(", ")})`;
        return m.returns === "void"
          ? `    else if (op == "${m.name}") { ${binds} ${call}; res.push_back("null"); }`
          : `    else if (op == "${m.name}") { ${binds} res.push_back(cj::ser(${call})); }`;
      })
      .join("\n");
    main = `  cj::J ops = cj::parse(l[0]), args = cj::parse(l[1]);
  vector<string> res; ${sig.className}* obj = nullptr;
  for (size_t i = 0; i < ops.a.size(); i++) {
    const string& op = ops.a[i].s; const cj::J& a = args.a[i];
    if (op == "${sig.className}") { obj = new ${sig.className}(${ctorArgs}); res.push_back("null"); }
${branches}
    else throw runtime_error("Unknown operation " + op);
  }
  cout << cj::join(res) << "\\n";`;
  }

  return `#include <bits/stdc++.h>
using namespace std;
${nodes}
${defines}
#line 1 "solution.cpp"
${code}
#line 1 "driver.cpp"
${CPP_RUNTIME}
int main() {
  ios::sync_with_stdio(false);
  vector<string> l = cj::lines();
${main}
  return 0;
}
`;
}

// ─── Public API ────────────────────────────────────────────────────────────

export interface BuiltProgram {
  source: string;
  /** Lines added above the student's code (for error remapping). */
  lineOffset: number;
}

export function buildProgram(sig: Signature, lang: CodeLanguage, code: string): BuiltProgram {
  switch (lang) {
    case "PYTHON":
      return { source: pythonProgram(sig, code), lineOffset: 1 };
    case "JAVASCRIPT":
      return { source: javascriptProgram(sig, code), lineOffset: 0 };
    case "JAVA":
      return { source: javaProgram(sig, code), lineOffset: 1 };
    case "CPP":
      return { source: cppProgram(sig, code), lineOffset: 0 }; // #line directives handle C++
  }
}

/** Shift line numbers in compiler/runtime output so they match the editor. */
export function remapLineNumbers(text: string | null, lang: CodeLanguage, offset: number): string | null {
  if (!text || offset === 0) return text;
  const shift = (n: string) => String(Math.max(1, Number(n) - offset));
  if (lang === "PYTHON") return text.replace(/(File "[^"]*main\.py", line )(\d+)/g, (_, p, n) => p + shift(n));
  if (lang === "JAVA") return text.replace(/(Main\.java:)(\d+)/g, (_, p, n) => p + shift(n));
  return text;
}

/** One JSON line per argument: the stored test input format. */
export function encodeInput(args: unknown[]): string {
  return args.map((a) => JSON.stringify(a)).join("\n");
}

export type { CompareMode };

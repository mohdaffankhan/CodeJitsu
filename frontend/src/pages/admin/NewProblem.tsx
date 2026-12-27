import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FileJson, Info } from "lucide-react";
import { api } from "../../lib/api";
import { apiErrorMessage } from "../../lib/axios";
import { Spinner } from "../../components/ui";

/**
 * Raw stdin/stdout problems for admins. Catalog problems (typed signatures, generated
 * drivers, four reference solutions) are authored as packages in backend/problems and seeded.
 */
const TEMPLATE = {
  title: "Sum of Two Numbers",
  description: "Read two integers `a` and `b` on one line and print their sum.",
  difficulty: "EASY",
  tags: ["math"],
  examples: [{ input: "2 3", output: "5", explanation: "2 + 3 = 5" }],
  constraints: ["-10^9 <= a, b <= 10^9"],
  hints: ["Read the whole line and split it."],
  editorial: "Parse both numbers and print `a + b`. Use 64-bit integers in typed languages.",
  testCases: [
    { input: "2 3", output: "5", isSample: true },
    { input: "-4 10", output: "6" },
    { input: "1000000000 1000000000", output: "2000000000" },
  ],
  codeSnippets: {
    PYTHON: "a, b = map(int, input().split())\n# print the answer\n",
    JAVASCRIPT: "const [a, b] = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\n// print the answer\n",
  },
  referenceSolutions: {
    PYTHON: "a, b = map(int, input().split())\nprint(a + b)\n",
    JAVASCRIPT: "const [a, b] = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconsole.log(a + b);\n",
  },
};

export default function NewProblem() {
  const navigate = useNavigate();
  const [text, setText] = useState(() => JSON.stringify(TEMPLATE, null, 2));
  const [saving, setSaving] = useState(false);

  const parsed = useMemo(() => {
    try {
      return { value: JSON.parse(text) as Record<string, unknown>, error: null };
    } catch (e) {
      return { value: null, error: (e as Error).message };
    }
  }, [text]);

  const save = async () => {
    if (!parsed.value) return;
    setSaving(true);
    try {
      const created = await api.createProblem(parsed.value);
      toast.success("Problem created. Every reference solution passed.");
      navigate(`/problems/${created.id}`);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not create the problem"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">New problem</h1>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-ghost" onClick={() => setText(JSON.stringify(TEMPLATE, null, 2))}>Reset template</button>
          <button className="btn btn-primary" disabled={!parsed.value || saving} onClick={save}>{saving && <Spinner />} Validate and create</button>
        </div>
      </div>

      <div className="card flex gap-3 border-info/25 bg-info/5 p-4 text-sm text-ink-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-info" />
        <p>
          This creates a raw stdin/stdout problem. Every reference solution is run against every test case before the problem is saved.
          Catalog problems with typed signatures and generated drivers for all four languages are authored as packages in{" "}
          <code className="font-mono text-ink-100">backend/problems</code> and loaded with <code className="font-mono text-ink-100">npm run db:seed</code>.
        </p>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-ink-700/70 px-4 py-2.5 text-sm">
          <span className="flex items-center gap-2 text-ink-300"><FileJson className="h-4 w-4" /> problem.json</span>
          {parsed.error ? <span className="text-xs text-hard">{parsed.error}</span> : <span className="text-xs text-easy">Valid JSON</span>}
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          className="block h-[65vh] w-full resize-none bg-ink-950 p-4 font-mono text-[13px] leading-relaxed text-ink-100 focus:outline-none"
        />
      </div>
    </div>
  );
}

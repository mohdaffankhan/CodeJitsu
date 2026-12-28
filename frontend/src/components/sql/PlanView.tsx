import { AlertTriangle } from "lucide-react";
import { cn } from "../../lib/cn";

type PlanNode = {
  "Node Type": string;
  "Relation Name"?: string;
  Alias?: string;
  "Index Name"?: string;
  "Join Type"?: string;
  Strategy?: string;
  "Sort Key"?: string[];
  "Group Key"?: string[];
  "Hash Cond"?: string;
  "Merge Cond"?: string;
  "Index Cond"?: string;
  Filter?: string;
  "Join Filter"?: string;
  "Rows Removed by Filter"?: number;
  "Total Cost"?: number;
  "Plan Rows"?: number;
  "Actual Rows"?: number;
  "Actual Loops"?: number;
  "Actual Total Time"?: number;
  Plans?: PlanNode[];
};

type ExplainJson = { Plan: PlanNode; "Planning Time"?: number; "Execution Time"?: number }[];

const fmtMs = (ms: number | undefined) => (ms === undefined ? "–" : ms < 1 ? `${ms.toFixed(3)} ms` : `${ms.toFixed(2)} ms`);

function describe(n: PlanNode): string {
  const parts: string[] = [];
  if (n["Relation Name"]) parts.push(`on ${n["Relation Name"]}${n.Alias && n.Alias !== n["Relation Name"] ? ` ${n.Alias}` : ""}`);
  if (n["Index Name"]) parts.push(`using ${n["Index Name"]}`);
  if (n["Join Type"] && n["Node Type"].includes("Join")) parts.push(`(${n["Join Type"]})`);
  if (n.Strategy && n["Node Type"] === "Aggregate") parts.push(`(${n.Strategy})`);
  return parts.join(" ");
}

function details(n: PlanNode): string[] {
  const out: string[] = [];
  for (const k of ["Hash Cond", "Merge Cond", "Index Cond", "Join Filter", "Filter"] as const) if (n[k]) out.push(`${k}: ${n[k]}`);
  if (n["Rows Removed by Filter"]) out.push(`Rows removed by filter: ${n["Rows Removed by Filter"]}`);
  if (n["Sort Key"]) out.push(`Sort key: ${n["Sort Key"].join(", ")}`);
  if (n["Group Key"]) out.push(`Group key: ${n["Group Key"].join(", ")}`);
  return out;
}

function Node({ node, rootTime, depth }: { node: PlanNode; rootTime: number; depth: number }) {
  const time = (node["Actual Total Time"] ?? 0) * (node["Actual Loops"] ?? 1);
  const share = rootTime > 0 ? Math.min(1, time / rootTime) : 0;
  const est = node["Plan Rows"] ?? 0;
  const actual = node["Actual Rows"] ?? 0;
  const misestimate = est > 0 && actual > 0 ? Math.max(est / actual, actual / est) : 1;
  const seqScanInLoop = node["Node Type"] === "Seq Scan" && (node["Actual Loops"] ?? 1) > 1;

  return (
    <li>
      <div className="relative rounded-lg border border-ink-700/70 bg-ink-900/50 px-3 py-2" style={{ marginLeft: depth * 18 }}>
        <div className="absolute inset-y-0 left-0 rounded-l-lg bg-ember-500/10" style={{ width: `${share * 100}%` }} aria-hidden />
        <div className="relative flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-[13px] font-semibold text-ink-100">{node["Node Type"]}</span>
          <span className="font-mono text-xs text-ink-300">{describe(node)}</span>
          <span className="ml-auto font-mono text-[11.5px] text-ink-400 tabular-nums">
            {fmtMs(time)} · {actual} row{actual === 1 ? "" : "s"}
            {(node["Actual Loops"] ?? 1) > 1 && ` × ${node["Actual Loops"]} loops`} · est. {est}
          </span>
        </div>
        {details(node).map((d) => (
          <p key={d} className="relative truncate font-mono text-[11.5px] text-ink-400" title={d}>
            {d}
          </p>
        ))}
        {(misestimate >= 10 || seqScanInLoop) && (
          <p className="relative mt-1 flex items-center gap-1 text-[11.5px] text-medium">
            <AlertTriangle className="h-3 w-3" />
            {seqScanInLoop
              ? "A full table scan repeated for every outer row — an index or a hash join would avoid it on big tables."
              : `Row estimate off by ${Math.round(misestimate)}×.`}
          </p>
        )}
      </div>
      {node.Plans && node.Plans.length > 0 && (
        <ul className="mt-1.5 space-y-1.5">
          {node.Plans.map((child, i) => (
            <Node key={i} node={child} rootTime={rootTime} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

/** EXPLAIN (ANALYZE, FORMAT JSON) as a tree with time bars and teaching notes. */
export function PlanView({ plan, className }: { plan: unknown; className?: string }) {
  const root = (plan as ExplainJson)?.[0];
  if (!root?.Plan) return <p className="text-sm text-ink-400">No plan available.</p>;
  const rootTime = (root.Plan["Actual Total Time"] ?? 0) * (root.Plan["Actual Loops"] ?? 1);
  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-400">
        <span>Planning <span className="font-mono text-ink-200">{fmtMs(root["Planning Time"])}</span></span>
        <span>Execution <span className="font-mono text-ink-200">{fmtMs(root["Execution Time"])}</span></span>
        <span>Read it bottom-up: the deepest nodes run first and feed their parents. The shaded bar is each node's share of the total time.</span>
      </div>
      <ul className="space-y-1.5">
        <Node node={root.Plan} rootTime={rootTime} depth={0} />
      </ul>
    </div>
  );
}

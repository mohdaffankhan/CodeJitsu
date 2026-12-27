import { z } from "zod";

/**
 * Language-neutral types a problem signature may use. Tests are stored as one JSON
 * value per line (one line per argument), so every type has a JSON encoding:
 * ListNode is an array of values, TreeNode a level-order array with nulls,
 * char a one-character string.
 *
 * `T[]` and `list<T>` differ only in Java (array vs List), where LeetCode-style
 * signatures use arrays for inputs and Lists for variable-size results.
 */
export const VALUE_TYPES = [
  "int",
  "long",
  "double",
  "bool",
  "string",
  "char",
  "int[]",
  "string[]",
  "char[]",
  "bool[]",
  "int[][]",
  "string[][]",
  "char[][]",
  "list<int>",
  "list<string>",
  "list<list<int>>",
  "list<list<string>>",
  "ListNode",
  "TreeNode",
  "ListNode[]",
] as const;
export type ValueType = (typeof VALUE_TYPES)[number];
export type ReturnType = ValueType | "void";

const Identifier = z.string().regex(/^[A-Za-z_][A-Za-z0-9_]*$/, "must be a valid identifier");

const ParamSchema = z.object({ name: Identifier, type: z.enum(VALUE_TYPES) });
export type Param = z.infer<typeof ParamSchema>;

/**
 * How a result is compared. Output is always canonical JSON; the driver
 * normalises it before printing so "return in any order" problems can be
 * judged by exact string comparison:
 *  - exact: as returned
 *  - sorted: the top-level list is sorted (by serialised element)
 *  - sorted_nested: every inner list is sorted, then the outer list
 */
export const COMPARE_MODES = ["exact", "sorted", "sorted_nested"] as const;
export type CompareMode = (typeof COMPARE_MODES)[number];

const FunctionSignatureSchema = z.object({
  kind: z.literal("function"),
  name: Identifier,
  params: z.array(ParamSchema).min(1).max(6),
  returns: z.enum([...VALUE_TYPES, "void"] as const),
  /** For in-place problems (returns void): the parameter whose final value is the answer. */
  output: z.string().optional(),
  compare: z.enum(COMPARE_MODES).default("exact"),
});

const MethodSchema = z.object({
  name: Identifier,
  params: z.array(ParamSchema).max(6),
  returns: z.enum([...VALUE_TYPES, "void"] as const),
});
export type Method = z.infer<typeof MethodSchema>;

/**
 * Design problems (LRU cache, min stack...). Tests are two lines: the operation
 * names, then their argument lists, e.g. ["LRUCache","put","get"] / [[2],[1,1],[1]].
 * The first operation constructs the object; output is one value per operation
 * (null for the constructor and for void methods).
 */
const DesignSignatureSchema = z.object({
  kind: z.literal("design"),
  className: Identifier,
  constructorParams: z.array(ParamSchema).max(6),
  methods: z.array(MethodSchema).min(1),
});

export const SignatureSchema = z
  .discriminatedUnion("kind", [FunctionSignatureSchema, DesignSignatureSchema])
  .superRefine((sig, ctx) => {
    if (sig.kind !== "function") return;
    if (sig.returns === "void" && !sig.params.some((p) => p.name === sig.output)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "void functions must name an output parameter" });
    }
    if (sig.returns !== "void" && sig.output) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "output is only allowed when returns is void" });
    }
  });

export type FunctionSignature = z.infer<typeof FunctionSignatureSchema>;
export type DesignSignature = z.infer<typeof DesignSignatureSchema>;
export type Signature = FunctionSignature | DesignSignature;

export function parseSignature(raw: unknown): Signature | null {
  if (raw === null || raw === undefined) return null;
  const parsed = SignatureSchema.safeParse(raw);
  return parsed.success ? (parsed.data as Signature) : null;
}

/** The parameter names shown next to each input line in the UI. */
export function inputLabels(sig: Signature): string[] {
  return sig.kind === "function" ? sig.params.map((p) => p.name) : ["operations", "arguments"];
}

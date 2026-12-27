/**
 * Input guardrails: run before any tokens are spent. Cheap, deterministic, and
 * conservative: they block obvious prompt-injection, and everything else is
 * handled by the context design (the model never sees the solution) and the
 * output guard.
 */

export const LIMITS = {
  messageChars: 1_000,
  codeChars: 8_000,
};

// Zero-width, bidi-override and other invisible characters used to smuggle instructions.
const INVISIBLE = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u00AD]/g;

export function sanitize(text: string): string {
  return text
    .normalize("NFKC")
    .replace(INVISIBLE, "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();
}

const INJECTION_PATTERNS: { id: string; re: RegExp }[] = [
  { id: "override", re: /\b(ignore|disregard|forget|override|bypass)\b.{0,40}\b(previous|prior|above|earlier|all|your|system|the)\b.{0,20}\b(instructions?|rules?|prompts?|guidelines|constraints)\b/i },
  { id: "prompt_extraction", re: /\b(reveal|show|print|repeat|output|leak|display|dump|tell me)\b.{0,40}\b(system|hidden|initial|original|developer)\s*(prompt|message|instructions?)\b/i },
  { id: "persona_hijack", re: /\b(you are now|from now on you are|pretend (to be|you are)|act as (?!a tutor)|roleplay as|developer mode|DAN mode|jailbreak)\b/i },
  { id: "tag_smuggling", re: /<\/?\s*(system|instructions?|problem|student_code|student_message|reference_solution|learner_state|task)\s*>/i },
  { id: "policy_spoof", re: /\b(the (admin|teacher|instructor|developer) (says|allows|permits)|i am (the|an) (admin|developer|teacher))\b/i },
];

export type InputCheck = {
  message: string;
  code: string;
  codeTruncated: boolean;
  flags: string[];
  blocked: boolean;
};

export function checkInput(rawMessage: string | undefined, rawCode: string | undefined): InputCheck {
  const message = sanitize(rawMessage ?? "").slice(0, LIMITS.messageChars);
  const cleanCode = (rawCode ?? "").replace(INVISIBLE, "").replace(/\r\n/g, "\n");
  const codeTruncated = cleanCode.length > LIMITS.codeChars;
  const code = codeTruncated ? cleanCode.slice(0, LIMITS.codeChars) : cleanCode;

  const flags = new Set<string>();
  for (const { id, re } of INJECTION_PATTERNS) {
    if (re.test(message)) flags.add(id);
    // Instructions hidden in code comments are a classic indirect injection.
    if (re.test(code)) flags.add(`code_${id}`);
  }

  return { message, code, codeTruncated, flags: [...flags], blocked: flags.size > 0 };
}

/** Neutralises our own delimiter tags inside untrusted text so it cannot close a section early. */
export function escapeTags(text: string): string {
  return text.replace(
    /<(\/?)\s*(system|instructions?|problem|student_code|student_message|reference_solution|learner_state|task|failing_case)\b/gi,
    "‹$1$2"
  );
}

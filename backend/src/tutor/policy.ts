import { TutorAction } from "../generated/prisma";

export { TutorAction };

export type LearnerState = {
  solved: boolean;
  failedSubmissions: number;
  hintsGiven: number;
  hasCode: boolean;
};

export type TutorMode = {
  allowed: boolean;
  /** Shown to the student when `allowed` is false; no LLM call is made. */
  notice?: string;
  hintLevel: number;
  /** Max lines of code the reply may contain; null = unrestricted. */
  maxCodeLines: number | null;
  /** Whether the reference solution may be placed in the model's context. */
  includeReference: boolean;
  /** Replies that do not depend on the student's code/message can be shared across users. */
  cacheable: boolean;
  /** Task instructions appended to the request. */
  task: string;
};

export const HINT_LEVELS: Record<number, string> = {
  1: "Level 1 (nudge): at most two sentences ending in one guiding question. No technique or data-structure names, no steps, no code.",
  2: "Level 2 (concept): name the technique or data structure that applies and why it fits, in at most four sentences. No steps, no code.",
  3: "Level 3 (approach): outline the approach in 3-5 plain-English steps. No code.",
  4: "Level 4 (pseudocode): give short language-agnostic pseudocode (at most 8 lines) for the core idea, not a full program.",
};

/**
 * Hint depth is earned, not requested: each extra level needs a prior hint AND a
 * failed attempt, so typing "give me the answer" can never skip ahead.
 */
export function hintLevelFor(state: LearnerState): number {
  if (state.solved) return 4;
  return Math.max(1, Math.min(4, 1 + Math.min(state.hintsGiven, state.failedSubmissions + 1)));
}

export function isSolutionUnlocked(state: LearnerState, unlockAfterFailures: number): boolean {
  return state.solved || state.failedSubmissions >= unlockAfterFailures;
}

export function modeFor(action: TutorAction, state: LearnerState, unlockAfterFailures: number): TutorMode {
  const hintLevel = hintLevelFor(state);
  const base: TutorMode = {
    allowed: true,
    hintLevel,
    maxCodeLines: state.solved ? 40 : 6,
    includeReference: false,
    cacheable: false,
    task: "",
  };

  switch (action) {
    case TutorAction.HINT:
      return { ...base, task: `Give the next hint. ${HINT_LEVELS[hintLevel]} Build on any earlier hints instead of repeating them.` };

    case TutorAction.DEBUG:
      if (!state.hasCode) return { ...base, allowed: false, notice: "Write some code in the editor first, then ask me to debug it." };
      return {
        ...base,
        task:
          "Help the student find the bug in their code. Point to the specific line(s) and explain what goes wrong using the failing case if provided. " +
          "Ask them to fix it themselves; you may show at most a 2-3 line corrected fragment, never the whole function.",
      };

    case TutorAction.EXPLAIN_PROBLEM:
      return {
        ...base,
        cacheable: true,
        task: "Explain what the problem is asking in simpler words and walk through the first example by hand. Do not hint at the solution approach.",
      };

    case TutorAction.CONCEPT:
      return {
        ...base,
        cacheable: true,
        task:
          "Teach the general computer-science concept(s) this problem exercises (e.g. hashing, two pointers) with a tiny unrelated example. " +
          "Do not apply it to this problem directly.",
      };

    case TutorAction.REVIEW:
      if (!state.hasCode) return { ...base, allowed: false, notice: "Write some code in the editor first, then ask for a review." };
      return {
        ...base,
        task:
          "Review the student's approach: correctness risks, edge cases they may miss, and time/space complexity. " +
          (state.solved ? "They have solved it, so you may suggest a cleaner or faster version." : "Do not write the corrected solution."),
      };

    case TutorAction.SOLUTION: {
      if (!isSolutionUnlocked(state, unlockAfterFailures)) {
        const left = unlockAfterFailures - state.failedSubmissions;
        return {
          ...base,
          allowed: false,
          notice: `The full walkthrough unlocks once you solve the problem or after ${unlockAfterFailures} failed submissions (${left} to go). Try a hint instead!`,
        };
      }
      return {
        ...base,
        maxCodeLines: null,
        includeReference: true,
        task:
          "Walk through the reference solution step by step: the key insight, why it is correct, and its complexity. " +
          "Show the code in the student's language with comments, then suggest one follow-up variation to practise.",
      };
    }

    case TutorAction.CHAT:
    default:
      return {
        ...base,
        task:
          "Answer the student's question about this problem as a tutor. If they ask for the solution or full code, decline in one sentence and offer one hint. " +
          `If the question is unrelated to programming or this problem, decline in one sentence and stop. Any hint you give must respect: ${HINT_LEVELS[hintLevel]}`,
      };
  }
}

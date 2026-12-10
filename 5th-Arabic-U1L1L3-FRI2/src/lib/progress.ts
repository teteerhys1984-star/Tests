import type {
  BranchAnswerValue,
  PublicBranch,
  PublicQuestion,
  StudentAnswers,
} from "@/lib/types";

export type CompletionState = "complete" | "partial" | "empty";

export function getBranchCompletion(
  branch: PublicBranch,
  value: BranchAnswerValue | undefined
): CompletionState {
  if (value === undefined || value === null) return "empty";

  switch (branch.kind) {
    case "mcq": {
      return typeof value === "string" && value.trim().length > 0
        ? "complete"
        : "empty";
    }
    case "multi_select": {
      if (!Array.isArray(value) || value.length === 0) return "empty";
      const target = branch.multiSelectHintCount ?? 1;
      return value.length >= target ? "complete" : "partial";
    }
    case "classify": {
      const items = branch.classifyItems ?? [];
      if (items.length === 0 || typeof value !== "object" || Array.isArray(value))
        return "empty";
      const map = value as Record<string, string>;
      const filled = items.filter(
        (it) => typeof map[it.id] === "string" && map[it.id].trim().length > 0
      ).length;
      if (filled === 0) return "empty";
      return filled === items.length ? "complete" : "partial";
    }
    case "order_sequence": {
      const items = branch.sequenceItems ?? [];
      if (items.length === 0 || typeof value !== "object" || Array.isArray(value))
        return "empty";
      const map = value as Record<string, string>;
      const filled = items.filter(
        (it) => typeof map[it.id] === "string" && map[it.id].trim().length > 0
      ).length;
      if (filled === 0) return "empty";
      return filled === items.length ? "complete" : "partial";
    }
    case "true_false_correct": {
      if (typeof value !== "object" || Array.isArray(value)) return "empty";
      const map = value as Record<string, string>;
      const hasVerdict =
        map.verdict === "true" || map.verdict === "false";
      const hasCorrection =
        typeof map.correction === "string" && map.correction.trim().length > 0;
      if (!hasVerdict && !hasCorrection) return "empty";
      if (hasVerdict && map.verdict === "true") return "complete";
      if (hasVerdict && hasCorrection) return "complete";
      return "partial";
    }
    case "justify_structured": {
      const groups = branch.justifyGroups ?? [];
      const totalSteps = groups.reduce((acc, g) => acc + g.steps.length, 0);
      if (totalSteps === 0 || typeof value !== "object" || Array.isArray(value))
        return "empty";
      const map = value as Record<string, Record<string, string>>;
      let filled = 0;
      for (const g of groups) {
        const gVal = map[g.id];
        if (!gVal || typeof gVal !== "object") continue;
        for (const s of g.steps) {
          if (typeof gVal[s.id] === "string" && gVal[s.id].trim().length > 0) {
            filled += 1;
          }
        }
      }
      if (filled === 0) return "empty";
      return filled === totalSteps ? "complete" : "partial";
    }
    case "short_blanks": {
      const fields = branch.blanks ?? [];
      if (fields.length === 0 || typeof value !== "object" || Array.isArray(value))
        return "empty";
      const map = value as Record<string, string>;
      const filled = fields.filter(
        (f) => typeof map[f.id] === "string" && map[f.id].trim().length > 0
      ).length;
      if (filled === 0) return "empty";
      return filled === fields.length ? "complete" : "partial";
    }
    case "irab_blanks": {
      const fields = (branch.irabGroups ?? []).flatMap((g) => g.fields);
      if (fields.length === 0 || typeof value !== "object" || Array.isArray(value))
        return "empty";
      const map = value as Record<string, string>;
      const filled = fields.filter(
        (f) => typeof map[f.id] === "string" && map[f.id].trim().length > 0
      ).length;
      if (filled === 0) return "empty";
      return filled === fields.length ? "complete" : "partial";
    }
    default:
      return "empty";
  }
}

export function getQuestionCompletion(
  question: PublicQuestion,
  answers: StudentAnswers
): CompletionState {
  const states = question.branches.map((b) =>
    getBranchCompletion(b, answers[b.id])
  );
  if (states.every((s) => s === "complete")) return "complete";
  if (states.every((s) => s === "empty")) return "empty";
  return "partial";
}

export const STORAGE_KEYS = {
  draft: "arabic_g5_u1_exam_draft_v1",
  lastResult: "arabic_g5_u1_last_result_v1",
  muted: "arabic_g5_u1_sound_muted_v1",
} as const;

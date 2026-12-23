import { ALL_PARTS } from "@/data/quiz";
import type { AnswerMap } from "@/lib/grading";

/** إجابات نموذجية كاملة مبنية من بيانات المصدر نفسها */
export const PERFECT: AnswerMap = Object.fromEntries(
  ALL_PARTS.map(({ part }) => {
    switch (part.kind) {
      case "mcq":
        return [part.id, { mcq: part.answerId }];
      case "tf":
        return [part.id, { tf: part.tfAnswer }];
      case "dropdown":
        return [part.id, { blanks: (part.blanks ?? []).map((b) => b.answer) }];
      case "input":
        return [part.id, { text: part.input!.accept[0] }];
      case "match":
        return [part.id, { match: Object.fromEntries((part.pairs ?? []).map((p, i) => [String(i), p.right])) }];
      case "classify":
        return [part.id, { classify: Object.fromEntries((part.items ?? []).map((it, i) => [String(i), it.category])) }];
    }
  }),
);

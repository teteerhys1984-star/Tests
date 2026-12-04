/**
 * Pre-submission review inspection.
 * Identifies answered, partly answered, and unanswered items without exposing
 * correct answers, options, marking keys, or explanations.
 */
import { EXAM, PART_COUNT } from "../data/exam";
import { partState, type AnsweredState, type Answers } from "./grading";

export interface UnansweredPartRef {
  partId: string;
  qIndex: number;
  qId: number;
  partLabel: string;
  questionTitle: string;
  state: Exclude<AnsweredState, "done">;
}

export interface QuestionReviewSummary {
  qIndex: number;
  qId: number;
  title: string;
  doneParts: number;
  totalParts: number;
  complete: boolean;
  incompleteLabels: string[];
}

export function getIncompleteParts(answers: Answers): UnansweredPartRef[] {
  const out: UnansweredPartRef[] = [];
  EXAM.forEach((q, qIndex) => {
    q.parts.forEach((p) => {
      const st = partState(p, answers[p.id]);
      if (st !== "done") {
        out.push({
          partId: p.id,
          qIndex,
          qId: q.id,
          partLabel: `${q.id}${p.label}`,
          questionTitle: q.title,
          state: st,
        });
      }
    });
  });
  return out;
}

export function getQuestionReviewSummary(
  answers: Answers
): QuestionReviewSummary[] {
  return EXAM.map((q, qIndex) => {
    const incompleteLabels: string[] = [];
    let doneParts = 0;
    for (const p of q.parts) {
      if (partState(p, answers[p.id]) === "done") doneParts++;
      else incompleteLabels.push(`${q.id}${p.label}`);
    }
    return {
      qIndex,
      qId: q.id,
      title: q.title,
      doneParts,
      totalParts: q.parts.length,
      complete: incompleteLabels.length === 0,
      incompleteLabels,
    };
  });
}

export function getReviewCounts(answers: Answers): {
  answeredParts: number;
  incompleteParts: number;
  totalParts: number;
} {
  const incompleteParts = getIncompleteParts(answers).length;
  return {
    answeredParts: PART_COUNT - incompleteParts,
    incompleteParts,
    totalParts: PART_COUNT,
  };
}

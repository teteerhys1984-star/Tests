import { EXAM_QUESTIONS, type Subpart } from "../examData";
import type { AnswerState } from "./storage";

export function normalizeText(s: unknown): string {
  if (typeof s !== "string") return "";
  let t = s.trim().toLowerCase();
  t = t.replace(/\s+/g, " ");
  // remove terminal punctuation (., !, ?) and surrounding quotes
  t = t.replace(/^["'“”]+|["'“”]+$/g, "");
  t = t.replace(/[.!?]+$/g, "");
  t = t.trim();
  return t;
}

export interface ItemScore {
  itemId: string;
  label: string;
  max: number;
  score: number;
  answered: boolean;
  correct: boolean; // full marks
  studentDisplay: string;
  correctDisplay: string;
  explanation: string;
}

export interface SubpartScore {
  subpartId: string;
  questionId: number;
  part: "A" | "B";
  lesson: string;
  max: number;
  score: number;
  answered: boolean; // any item answered
  fullyAnswered: boolean; // all items answered
  correct: boolean; // full marks
  items: ItemScore[];
}

function emptyVal(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === "string") return v.trim() === "";
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    return Object.values(o).every((x) => emptyVal(x));
  }
  return false;
}

function orderingPartial(student: string[], correct: string[]): number {
  if (!student || student.length !== correct.length) return 0;
  let matches = 0;
  for (let i = 0; i < correct.length; i++) {
    if (student[i] === correct[i]) matches++;
  }
  if (matches === correct.length) return 2;
  // Partial credit: all words used and the sentence starts correctly,
  // but the remaining order is not perfect.
  if (student[0] === correct[0]) return 1;
  return 0;
}

export function scoreSubpart(sub: Subpart, answers: Record<string, any> | undefined): SubpartScore {
  const ans = answers || {};
  const items: ItemScore[] = [];

  switch (sub.kind) {
    case "choose-form": {
      for (const it of sub.items) {
        const v = ans[it.id];
        const answered = !emptyVal(v);
        const ok = typeof v === "string" && v === it.answer;
        const opt = sub.items
          .find((x) => x.id === it.id)
          ?.options.find((o) => o.label === v);
        items.push({
          itemId: it.id,
          label: it.id,
          max: 2,
          score: ok ? 2 : 0,
          answered,
          correct: ok,
          studentDisplay: answered && opt ? `${v}. ${opt.text}` : answered ? String(v) : "—",
          correctDisplay: `${it.answer}. ${it.answerText}`,
          explanation: it.explanation,
        });
      }
      break;
    }
    case "wordbank": {
      for (const s of sub.sentences) {
        const v = ans[s.id];
        const answered = !emptyVal(v);
        const ok = normalizeText(v) === normalizeText(s.answer);
        items.push({
          itemId: s.id,
          label: s.id,
          max: 2,
          score: ok ? 2 : 0,
          answered,
          correct: ok,
          studentDisplay: answered ? String(v) : "—",
          correctDisplay: s.answer,
          explanation: s.explanation,
        });
      }
      break;
    }
    case "map-mcq":
    case "mini-mcq":
    case "reading-mcq": {
      for (const it of sub.items) {
        const v = ans[it.id];
        const answered = !emptyVal(v);
        const ok = typeof v === "string" && v === it.answer;
        const opt = it.options.find((o) => o.label === v);
        const correctOpt = it.options.find((o) => o.label === it.answer);
        items.push({
          itemId: it.id,
          label: it.id,
          max: 2,
          score: ok ? 2 : 0,
          answered,
          correct: ok,
          studentDisplay: answered && opt ? `${v}. ${opt.text}` : answered ? String(v) : "—",
          correctDisplay: `${it.answer}. ${correctOpt ? correctOpt.text : ""}`,
          explanation: it.explanation,
        });
      }
      break;
    }
    case "truefalse": {
      for (const it of sub.items) {
        const v = ans[it.id];
        const answered = v === true || v === false || v === "true" || v === "false";
        const bv = v === true || v === "true";
        const ok = answered && bv === it.answer;
        items.push({
          itemId: it.id,
          label: it.id,
          max: 2,
          score: ok ? 2 : 0,
          answered,
          correct: ok,
          studentDisplay: !answered ? "—" : bv ? "True" : "False",
          correctDisplay: it.answer ? "True" : "False",
          explanation: it.explanation,
        });
      }
      break;
    }
    case "matching": {
      for (const p of sub.pairs) {
        const v = ans[p.id];
        const answered = !emptyVal(v);
        const ok = typeof v === "string" && normalizeText(v) === normalizeText(p.answer);
        items.push({
          itemId: p.id,
          label: p.id,
          max: 2,
          score: ok ? 2 : 0,
          answered,
          correct: ok,
          studentDisplay: answered ? String(v) : "—",
          correctDisplay: p.answer,
          explanation: p.explanation,
        });
      }
      break;
    }
    case "ordering": {
      for (const it of sub.items) {
        const v = ans[it.id] as string[] | undefined;
        const answered = Array.isArray(v) && v.length > 0;
        const full = Array.isArray(v) && v.length === it.correct.length;
        const score = answered && full ? orderingPartial(v as string[], it.correct) : 0;
        items.push({
          itemId: it.id,
          label: it.id,
          max: 2,
          score,
          answered,
          correct: score === 2,
          studentDisplay: answered && Array.isArray(v) ? (v as string[]).join(" ") : "—",
          correctDisplay: it.correctSentence,
          explanation: it.explanation,
        });
      }
      break;
    }
    case "fill": {
      for (const it of sub.items) {
        const v = ans[it.id];
        const answered = !emptyVal(v);
        const nv = normalizeText(v);
        const ok =
          answered &&
          (nv === normalizeText(it.answer) ||
            it.alternatives.some((a) => nv === normalizeText(a)));
        items.push({
          itemId: it.id,
          label: it.id,
          max: 2,
          score: ok ? 2 : 0,
          answered,
          correct: ok,
          studentDisplay: answered ? String(v).trim() : "—",
          correctDisplay: it.answer,
          explanation: it.explanation,
        });
      }
      break;
    }
    case "fill-double": {
      for (const it of sub.items) {
        const raw = ans[it.id] as { be?: string; verb?: string } | undefined;
        const beV = raw?.be ?? "";
        const verbV = raw?.verb ?? "";
        const beAnswered = !emptyVal(beV);
        const verbAnswered = !emptyVal(verbV);
        const answered = beAnswered || verbAnswered;
        const beOk = beAnswered && normalizeText(beV) === normalizeText(it.answerBe);
        const verbOk = verbAnswered && normalizeText(verbV) === normalizeText(it.answerVerb);
        const score = (beOk ? 1 : 0) + (verbOk ? 1 : 0);
        items.push({
          itemId: it.id,
          label: it.id,
          max: 2,
          score,
          answered,
          correct: score === 2,
          studentDisplay: !answered
            ? "—"
            : `${beAnswered ? String(beV).trim() : "___"} + ${verbAnswered ? String(verbV).trim() : "___"}`,
          correctDisplay: `${it.answerBe} + ${it.answerVerb}`,
          explanation: it.explanation,
        });
      }
      break;
    }
  }

  const score = items.reduce((a, b) => a + b.score, 0);
  const answered = items.some((i) => i.answered);
  const fullyAnswered = items.every((i) => i.answered);
  return {
    subpartId: sub.id,
    questionId: sub.questionId,
    part: sub.part,
    lesson: sub.lesson,
    max: sub.marks,
    score,
    answered,
    fullyAnswered,
    correct: score === sub.marks,
    items,
  };
}

export interface ExamScore {
  total: number;
  percentage: number;
  correct: number; // subparts with full marks
  incorrect: number; // attempted but not full
  unanswered: number; // no item answered
  subparts: SubpartScore[];
}

export function scoreExam(state: AnswerState): ExamScore {
  const subs: SubpartScore[] = [];
  for (const q of EXAM_QUESTIONS) {
    for (const s of q.subparts) {
      subs.push(scoreSubpart(s, state[s.id]));
    }
  }
  const total = subs.reduce((a, b) => a + b.score, 0);
  const percentage = Math.round((total / 100) * 100);
  let correct = 0,
    incorrect = 0,
    unanswered = 0;
  for (const s of subs) {
    if (!s.answered) unanswered++;
    else if (s.correct) correct++;
    else incorrect++;
  }
  return { total, percentage, correct, incorrect, unanswered, subparts: subs };
}

export function subpartStatus(
  sub: Subpart,
  answers: Record<string, any> | undefined
): "answered" | "partial" | "unanswered" {
  const sc = scoreSubpart(sub, answers);
  if (!sc.answered) return "unanswered";
  if (sc.fullyAnswered) return "answered";
  return "partial";
}

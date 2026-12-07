import { QUESTIONS, Question, QuestionPart } from "../data/quiz";

/* ---------- answer shapes (persisted in localStorage) ---------- */
export type PartAnswer =
  | { kind: "mcq"; value: number | null }
  | { kind: "fill"; values: string[] }
  | { kind: "match"; selections: (number | null)[] }
  | { kind: "order"; order: number[] } // indices of chosen tokens
  | { kind: "write"; value: string }
  | { kind: "choiceGroup"; values: (number | null)[] };

export type AnswerMap = Record<string, PartAnswer>; // key = `${qid}:${pid}`

export const keyOf = (qid: string, pid: string) => `${qid}:${pid}`;

export function emptyAnswer(part: QuestionPart): PartAnswer {
  switch (part.type.kind) {
    case "mcq": return { kind: "mcq", value: null };
    case "fill": return { kind: "fill", values: part.type.items.map(() => "") };
    case "match": return { kind: "match", selections: part.type.left.map(() => null) };
    case "order": return { kind: "order", order: [] };
    case "write": return { kind: "write", value: "" };
    case "choiceGroup": return { kind: "choiceGroup", values: part.type.items.map(() => null) };
  }
}

/* ---------- normalization ---------- */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\u2018\u2019\u201A\u201B`]/g, "'")
    .replace(/n\u2019t/g, "n't")
    .replace(/[?.!,;:\u201C\u201D"()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokensOf(s: string): string[] {
  return normalize(s).split(" ").filter(Boolean);
}

/* ---------- per-part grading ---------- */
export interface ItemFeedback {
  text: string;
  correct: boolean;
}

export interface PartResult {
  qid: string;
  pid: string;
  max: number;
  earned: number;
  answered: boolean;
  correct: boolean; // full marks
  partialGiven: boolean;
  studentText: string;
  modelText: string;
  items?: ItemFeedback[];
}

const LETTERS = ["A", "B", "C", "D"];

function evalPartial(answer: string, rules?: { require: string[]; points: number }[]): number {
  if (!rules || rules.length === 0) return 0;
  const toks = tokensOf(answer);
  let best = 0;
  for (const r of [...rules].sort((x, y) => y.points - x.points)) {
    if (r.require.every((w) => toks.includes(normalize(w)))) {
      best = Math.max(best, r.points);
    }
  }
  return best;
}

export function gradePart(qid: string, part: QuestionPart, answer: PartAnswer | undefined): PartResult {
  const base: Omit<PartResult, "earned" | "answered" | "correct" | "studentText" | "modelText"> = {
    qid,
    pid: part.id,
    max: part.points,
    partialGiven: false,
  };
  const t = part.type;

  switch (t.kind) {
    case "mcq": {
      const v = answer?.kind === "mcq" ? answer.value : null;
      const correct = v === t.answer;
      return {
        ...base,
        earned: correct ? part.points : 0,
        answered: v !== null,
        correct,
        studentText: v === null ? "—" : `${LETTERS[v]}. ${t.options[v]}`,
        modelText: `${LETTERS[t.answer]}. ${t.options[t.answer]}`,
      };
    }

    case "fill": {
      const values = answer?.kind === "fill" ? answer.values : t.items.map(() => "");
      const perItem = part.points / t.items.length;
      const items: ItemFeedback[] = [];
      let earned = 0;
      let answered = false;
      const studentParts: string[] = [];
      const modelParts: string[] = [];
      t.items.forEach((it, i) => {
        const val = (values[i] ?? "").trim();
        if (val) answered = true;
        const ok = it.accept.some((a) => normalize(a) === normalize(val));
        if (ok) earned += perItem;
        items.push({ text: `${it.before}____${it.after}`, correct: ok });
        studentParts.push(it.before + (val ? `[${val}]` : "[ ___ ]") + it.after);
        modelParts.push(it.before + it.accept[0] + it.after);
      });
      return {
        ...base,
        earned: round2(earned),
        answered,
        correct: round2(earned) === part.points,
        partialGiven: earned > 0 && earned < part.points,
        studentText: studentParts.join("  "),
        modelText: modelParts.join("  "),
        items,
      };
    }

    case "match": {
      const sels = answer?.kind === "match" ? answer.selections : t.left.map(() => null);
      const perPair = part.points / t.left.length;
      const items: ItemFeedback[] = [];
      let earned = 0;
      let answered = false;
      const studentParts: string[] = [];
      const modelParts: string[] = [];
      t.left.forEach((l, i) => {
        const sel = sels[i];
        if (sel !== null && sel !== undefined) answered = true;
        const ok = sel === t.pairs[i];
        if (ok) earned += perPair;
        items.push({ text: l, correct: ok });
        studentParts.push(`${l} → ${sel === null || sel === undefined ? "___" : t.rightOptions[sel]}`);
        modelParts.push(`${l} → ${t.rightOptions[t.pairs[i]]}`);
      });
      return {
        ...base,
        earned: round2(earned),
        answered,
        correct: round2(earned) === part.points,
        partialGiven: earned > 0 && earned < part.points,
        studentText: studentParts.join("   ·   "),
        modelText: modelParts.join("   ·   "),
        items,
      };
    }

    case "order": {
      const order = answer?.kind === "order" ? answer.order : [];
      const sentence = order.map((i) => t.tokens[i]).join(" ");
      const answered = order.length > 0;
      const full = t.accept.some((a) => normalize(a) === normalize(sentence));
      const earned = full ? part.points : evalPartial(sentence, t.partial);
      return {
        ...base,
        earned: round2(Math.min(earned, part.points)),
        answered,
        correct: full,
        partialGiven: !full && earned > 0,
        studentText: sentence || "—",
        modelText: t.model,
      };
    }

    case "write": {
      const value = answer?.kind === "write" ? answer.value : "";
      const answered = value.trim().length > 0;
      const full = t.accept.some((a) => normalize(a) === normalize(value));
      const earned = full ? part.points : evalPartial(value, t.partial);
      return {
        ...base,
        earned: round2(Math.min(earned, part.points)),
        answered,
        correct: full,
        partialGiven: !full && earned > 0,
        studentText: value.trim() || "—",
        modelText: t.model,
      };
    }

    case "choiceGroup": {
      const values = answer?.kind === "choiceGroup" ? answer.values : t.items.map(() => null);
      const items: ItemFeedback[] = [];
      let earned = 0;
      let answered = false;
      const studentParts: string[] = [];
      const modelParts: string[] = [];
      t.items.forEach((it, i) => {
        const v = values[i];
        if (v !== null && v !== undefined) answered = true;
        const ok = v === it.answer;
        if (ok) earned += t.pointsEach;
        items.push({ text: it.stem, correct: ok });
        studentParts.push(`${i + 1}) ${v === null || v === undefined ? "___" : `${LETTERS[v]}. ${it.options[v]}`}`);
        modelParts.push(`${i + 1}) ${LETTERS[it.answer]}. ${it.options[it.answer]}`);
      });
      return {
        ...base,
        earned: round2(earned),
        answered,
        correct: round2(earned) === part.points,
        partialGiven: earned > 0 && earned < part.points,
        studentText: studentParts.join("   "),
        modelText: modelParts.join("   "),
        items,
      };
    }
  }
}

/* ---------- full attempt grading ---------- */
export interface QuestionResult {
  question: Question;
  parts: PartResult[];
  earned: number;
  max: number;
}

export interface AttemptResult {
  studentName: string;
  total: number;
  partA: number;
  partB: number;
  correctParts: number;
  partialParts: number;
  wrongParts: number;
  unansweredParts: number;
  totalParts: number;
  questions: QuestionResult[];
  passRate: number; // percent
  passed: boolean;
}

export function gradeAttempt(studentName: string, answers: AnswerMap): AttemptResult {
  let total = 0, partA = 0, partB = 0;
  let correctParts = 0, partialParts = 0, wrongParts = 0, unansweredParts = 0, totalParts = 0;
  const questions: QuestionResult[] = [];

  for (const q of QUESTIONS) {
    let qEarned = 0, qMax = 0;
    const parts: PartResult[] = [];
    for (const p of q.parts) {
      const r = gradePart(q.id, p, answers[keyOf(q.id, p.id)]);
      parts.push(r);
      qEarned += r.earned;
      qMax += r.max;
      totalParts++;
      if (!r.answered) unansweredParts++;
      else if (r.correct) correctParts++;
      else if (r.partialGiven) partialParts++;
      else wrongParts++;
    }
    total += qEarned;
    if (q.section === "A") partA += qEarned;
    else partB += qEarned;
    questions.push({ question: q, parts, earned: round2(qEarned), max: qMax });
  }

  const rounded = round2(total);
  const passRate = Math.round((rounded / 100) * 100);
  return {
    studentName,
    total: rounded,
    partA: round2(partA),
    partB: round2(partB),
    correctParts,
    partialParts,
    wrongParts,
    unansweredParts,
    totalParts,
    questions,
    passRate,
    passed: rounded >= 50,
  };
}

export interface LessonBreakdown {
  id: string;
  title: string;
  section: "A" | "B";
  awarded: number;
  max: number;
  sharedWithIntegrative?: boolean;
}

export const CURRICULUM_AND_GRAMMAR_LESSONS: {
  id: string;
  title: string;
  section: "A" | "B";
  questionIds: string[];
}[] = [
  { id: "L1", title: "Lesson 1 – Unit 1: At School", section: "A", questionIds: ["A1", "A5"] },
  { id: "L2", title: "Lesson 2 – Unit 2: Family", section: "A", questionIds: ["A2", "A5"] },
  { id: "L3", title: "Lesson 3 – Unit 3: Daily Routines", section: "A", questionIds: ["A3", "A5"] },
  { id: "L4", title: "Lesson 4 – Unit 4: The Five Senses", section: "A", questionIds: ["A4", "A5"] },
  { id: "L6", title: "Lesson 6: Present Simple", section: "B", questionIds: ["B1", "B2"] },
  { id: "L7", title: "Lesson 7: Present Simple — Negatives & Questions", section: "B", questionIds: ["B3", "B4"] },
  { id: "L8", title: "Lesson 8: Comprehensive Present Simple Review", section: "B", questionIds: ["B5"] },
];

export function computeLessonBreakdown(result: AttemptResult): LessonBreakdown[] {
  const byId = new Map(result.questions.map((qr) => [qr.question.id, qr]));
  return CURRICULUM_AND_GRAMMAR_LESSONS.map((l) => {
    let awarded = 0;
    let max = 0;
    for (const qid of l.questionIds) {
      const qr = byId.get(qid);
      if (qr) {
        awarded += qr.earned;
        max += qr.max;
      }
    }
    return {
      id: l.id,
      title: l.title,
      section: l.section,
      awarded: round2(awarded),
      max: round2(max),
      sharedWithIntegrative: l.questionIds.includes("A5"),
    };
  });
}

export function isPartAnswered(answer: PartAnswer | undefined): boolean {
  if (!answer) return false;
  switch (answer.kind) {
    case "mcq": return answer.value !== null;
    case "fill": return answer.values.some((v) => v.trim().length > 0);
    case "match": return answer.selections.some((s) => s !== null);
    case "order": return answer.order.length > 0;
    case "write": return answer.value.trim().length > 0;
    case "choiceGroup": return answer.values.some((v) => v !== null);
  }
}

export function questionAnswered(q: Question, answers: AnswerMap): boolean {
  return q.parts.some((p) => isPartAnswered(answers[keyOf(q.id, p.id)]));
}

export function countAnsweredParts(answers: AnswerMap): number {
  let n = 0;
  for (const q of QUESTIONS) for (const p of q.parts) if (isPartAnswered(answers[keyOf(q.id, p.id)])) n++;
  return n;
}

export function totalPartsCount(): number {
  return QUESTIONS.reduce((s, q) => s + q.parts.length, 0);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

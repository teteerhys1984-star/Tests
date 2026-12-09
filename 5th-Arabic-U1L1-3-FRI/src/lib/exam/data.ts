import { Q1, Q5, Q8 } from "./q-grammar";
import { Q2, Q4, Q7, Q10 } from "./q-comprehension";
import { Q3, Q6, Q9 } from "./q-spelling";
import type { Field, Part, Question } from "./types";

/** الأسئلة العشرة بحسب رقمها في المخطط. */
export const QUESTIONS: Question[] = [Q1, Q2, Q3, Q4, Q5, Q6, Q7, Q8, Q9, Q10];

/**
 * ترتيب العرض للطالبة: مخلوط بين الأقسام الثلاثة وبين الدروس الثلاثة،
 * ولا يتبع تسلسل الدروس ولا تسلسل المخطط.
 * فهم، قواعد، إملاء، قواعد، فهم، إملاء، قواعد، فهم، إملاء، فهم.
 */
export const EXAM_ORDER = ["q4", "q8", "q9", "q1", "q2", "q3", "q5", "q7", "q6", "q10"];

const byId = new Map(QUESTIONS.map((q) => [q.id, q]));

export const ORDERED_QUESTIONS: Question[] = EXAM_ORDER.map((id) => {
  const q = byId.get(id);
  if (!q) throw new Error(`سؤال غير موجود: ${id}`);
  return q;
});

export function questionMarks(q: Question): number {
  return q.parts.reduce((s, p) => s + p.fields.reduce((a, f) => a + f.marks, 0), 0);
}

export function partMarks(p: Part): number {
  return p.fields.reduce((a, f) => a + f.marks, 0);
}

export function allFields(): { q: Question; part: Part; field: Field }[] {
  const out: { q: Question; part: Part; field: Field }[] = [];
  for (const q of ORDERED_QUESTIONS) for (const part of q.parts) for (const field of part.fields) out.push({ q, part, field });
  return out;
}

export function findField(id: string) {
  return allFields().find((x) => x.field.id === id);
}

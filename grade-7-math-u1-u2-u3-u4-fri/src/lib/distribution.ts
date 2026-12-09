import type { ExamResult, Part, Question } from "../types";
import { QUESTION_ORDER, getOrderedQuestions } from "../data/questions";
import { LESSONS, LESSON_BY_ID, UNITS } from "../data/lessons";

export interface MarkTotal {
  id: number;
  title: string;
  awarded: number;
  max: number;
  partCount: number;
  questionNumbers: number[];
}

export interface PayloadLessonTotal {
  title: string;
  awarded: number;
  max: number;
}

export interface OverlapEntry {
  partId: string;
  questionId: string;
  questionNumber: number;
  label: string;
  lessonIds: number[];
  unitIds: number[];
  marks: number;
  note: string;
}

export const round2 = (value: number): number => Math.round(value * 100) / 100;

/**
 * مراجع كل فرع كما وسمتها بيانات المصدر. في هذا الاختبار يحمل كل فرع lessonId
 * واحدًا، وكل درس يتبع وحدة واحدة، لكن الدوال تدعم تعدد المراجع دون احتساب مزدوج
 * في نتيجة الاختبار الكلية (التي تُحسب من الفروع الـ66 مرة واحدة فقط).
 */
export function lessonIdsOfPart(part: Part): number[] {
  const extra = (part as Part & { lessonIds?: number[] }).lessonIds;
  const ids = Array.isArray(extra) && extra.length > 0 ? extra : [part.lessonId];
  return [...new Set(ids)].filter((id) => Boolean(LESSON_BY_ID[id]));
}

export function unitIdsOfPart(part: Part): number[] {
  return [...new Set(lessonIdsOfPart(part).map((id) => LESSON_BY_ID[id].unitId))];
}

function partResultMap(result: ExamResult): Map<string, { earned: number; max: number }> {
  const map = new Map<string, { earned: number; max: number }>();
  for (const question of result.questions) {
    for (const part of question.parts) {
      map.set(part.partId, { earned: part.earned, max: part.max });
    }
  }
  return map;
}

function sumFor(
  questions: Question[],
  result: ExamResult,
  id: number,
  matches: (part: Part, id: number) => boolean,
): { awarded: number; max: number; partCount: number; questionNumbers: number[] } {
  const grades = partResultMap(result);
  let awarded = 0;
  let max = 0;
  let partCount = 0;
  const questionNumbers: number[] = [];
  questions.forEach((question, qi) => {
    let inQuestion = false;
    for (const part of question.parts) {
      if (!matches(part, id)) continue;
      inQuestion = true;
      partCount += 1;
      max += part.marks;
      awarded += grades.get(part.id)?.earned ?? 0;
    }
    if (inQuestion) questionNumbers.push(qi + 1);
  });
  return { awarded: round2(awarded), max: round2(max), partCount, questionNumbers };
}

/** توزيع العلامات على الوحدات الأربع بحسب وسوم المصدر. */
export function unitTotals(result: ExamResult, order: string[] = QUESTION_ORDER): MarkTotal[] {
  const questions = getOrderedQuestions(order);
  return UNITS.map((unit) => ({
    id: unit.id,
    title: `الوحدة ${unit.id} — ${unit.title}`,
    ...sumFor(questions, result, unit.id, (part, id) => unitIdsOfPart(part).includes(id)),
  }));
}

/** توزيع العلامات على الدروس الـ16 بحسب وسوم المصدر. */
export function lessonMarkTotals(result: ExamResult, order: string[] = QUESTION_ORDER): MarkTotal[] {
  const questions = getOrderedQuestions(order);
  return LESSONS.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    ...sumFor(questions, result, lesson.id, (part, id) => lessonIdsOfPart(part).includes(id)),
  }));
}

/** الصيغة المعتمدة في عقد Google Sheets: { title, awarded, max } لكل درس. */
export function lessonTotals(result: ExamResult, order: string[] = QUESTION_ORDER): PayloadLessonTotal[] {
  return lessonMarkTotals(result, order).map(({ title, awarded, max }) => ({ title, awarded, max }));
}

export function unitLabel(unitId: number): string {
  const unit = UNITS.find((u) => u.id === unitId);
  return unit ? `الوحدة ${unit.id} — ${unit.title}` : `الوحدة ${unitId}`;
}

/**
 * الفروع المشتركة بين أكثر من درس: تظهر في كل درس مرجعي، لكن علاماتها تُحتسب
 * مرة واحدة فقط في maxTotal / total. فارغة هنا لأن لكل فرع درسًا واحدًا.
 */
export function lessonOverlap(order: string[] = QUESTION_ORDER): OverlapEntry[] {
  return overlapFor(order, lessonIdsOfPart, "الفرع مشترك بين عدة دروس؛ يُحتسب مرة واحدة في المجموع الكلي.");
}

/** الفروع المشتركة بين أكثر من وحدة؛ فارغة هنا لأن كل سؤال يقع ضمن وحدة واحدة. */
export function unitOverlap(order: string[] = QUESTION_ORDER): OverlapEntry[] {
  return overlapFor(order, unitIdsOfPart, "الفرع مشترك بين وحدتين؛ يُحتسب مرة واحدة في المجموع الكلي.");
}

function overlapFor(
  order: string[],
  idsOf: (part: Part) => number[],
  note: string,
): OverlapEntry[] {
  const entries: OverlapEntry[] = [];
  getOrderedQuestions(order).forEach((question, qi) => {
    question.parts.forEach((part, pi) => {
      const lessonIds = lessonIdsOfPart(part);
      const unitIds = unitIdsOfPart(part);
      const ids = idsOf(part);
      if (ids.length >= 2) {
        entries.push({
          partId: part.id,
          questionId: question.id,
          questionNumber: qi + 1,
          label: `${qi + 1}.${pi + 1}`,
          lessonIds,
          unitIds,
          marks: part.marks,
          note,
        });
      }
    });
  });
  return entries;
}

/** الفرق بين مجموع علامات الدروس والعلامة الكلية بسبب التداخل (0 عند عدم التداخل). */
export function overlapMarks(order: string[] = QUESTION_ORDER): number {
  const resultMax = getOrderedQuestions(order).reduce(
    (sum, q) => sum + q.parts.reduce((s, p) => s + p.marks, 0),
    0,
  );
  const lessonSum = lessonMarkTotals(emptyMaxResult(), order).reduce((sum, l) => sum + l.max, 0);
  return round2(lessonSum - resultMax);
}

function emptyMaxResult(): ExamResult {
  return {
    questions: [],
    total: 0,
    maxTotal: 0,
    percentage: 0,
    correctCount: 0,
    wrongCount: 0,
    unansweredCount: 0,
    partialCount: 0,
  };
}

export function gradeLabel(percentage: number): string {
  if (percentage >= 95) return "ممتاز";
  if (percentage >= 85) return "جيد جداً";
  if (percentage >= 75) return "جيد";
  if (percentage >= 65) return "مقبول";
  if (percentage >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

/**
 * ملخص النتيجة المعيارية لمنصة الاختبارات:
 * الدرجة من 100، النسبة، التقدير (نفس عتبات grade5-math-unit1 المعتمدة)،
 * توزيع العلامات حسب الدروس، وكشف الأجزاء غير المجابة قبل التسليم.
 *
 * العلامات الخام تبقى كما في المصدر (12 سؤالاً × 10 = 120)، والتحويل إلى 100
 * عرض فقط لا يمسّ بيانات الأسئلة ولا معايير التصحيح.
 */
import type { AnswerMap, ExamQuestion, QuestionScore } from '../data/types';
import { gradeExam, partIsAnswered, summarize } from './grading';
import { plainMathText } from './format';

/** المرجع المعروض للدرجة المعيارية. */
export const OUT_OF_MARKS = 100;

/** عتبات التقدير نفسها المعتمدة في grade5-math-unit1. */
export function gradeLabel(percent: number): string {
  if (percent >= 95) return 'ممتاز';
  if (percent >= 85) return 'جيد جداً';
  if (percent >= 75) return 'جيد';
  if (percent >= 65) return 'مقبول';
  if (percent >= 50) return 'ضعيف';
  return 'يحتاج إلى دعم';
}

/** الدرجة من 100 بنفس تقريب النسبة المستعمل في المصدر (نقطة عشرية واحدة). */
export function normalizeToHundred(score: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((score / total) * (OUT_OF_MARKS * 10)) / 10;
}

export type PartStatus = 'correct' | 'partial' | 'wrong' | 'unanswered';

export const STATUS_AR: Record<PartStatus, string> = {
  correct: 'صحيح',
  partial: 'جزئي',
  wrong: 'خطأ',
  unanswered: 'لم تُجب',
};

/** حالة الفرع من درجة PartScore (بلا كشف أي إجابة). */
export function partStatus(ps: { earned: number; possible: number; answered: boolean }): PartStatus {
  if (!ps.answered) return 'unanswered';
  if (ps.earned >= ps.possible - 1e-9) return 'correct';
  if (ps.earned > 0) return 'partial';
  return 'wrong';
}

export interface LessonTotal {
  title: string;
  unit: string;
  awarded: number;
  max: number;
}

/**
 * توزيع العلامات حسب الدروس: يُجمَّع كل درس (داخل وحدته) في مدخل واحد.
 * مجموع awarded = الدرجة الخام، ومجموع max = المجموع الكلي (120).
 */
export function lessonTotals(questions: ExamQuestion[], scores: QuestionScore[]): LessonTotal[] {
  const byKey = new Map<string, LessonTotal>();
  questions.forEach((q) => {
    const score = scores.find((s) => s.questionId === q.id);
    const key = `${q.syllabus.unit}§${q.syllabus.lesson}`;
    const entry =
      byKey.get(key) ??
      { title: q.syllabus.lesson, unit: q.syllabus.unit, awarded: 0, max: 0 };
    entry.awarded = Math.round((entry.awarded + (score?.earned ?? 0)) * 100) / 100;
    entry.max = Math.round((entry.max + q.marks) * 100) / 100;
    byKey.set(key, entry);
  });
  return [...byKey.values()];
}

export interface ScoreSummary {
  /** العلامة الخام كما في المصدر (من 120). */
  score: number;
  /** المجموع الكلي الخام (120). */
  total: number;
  /** الدرجة المعيارية من 100. */
  score100: number;
  /** النسبة المئوية. */
  percent: number;
  /** التقدير. */
  grade: string;
  fullQuestions: number;
  partialQuestions: number;
  wrongQuestions: number;
  correctParts: number;
  partialParts: number;
  wrongParts: number;
  unansweredParts: number;
}

/** يحسب الملخص المعياري كاملاً من الأسئلة والإجابات (دالة حتمية). */
export function buildScoreSummary(questions: ExamQuestion[], answers: AnswerMap): ScoreSummary {
  const scores = gradeExam(questions, answers);
  const sum = summarize(questions, scores);
  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  let partialParts = 0;
  let wrongParts = 0;
  scores.forEach((q) => {
    if (q.earned >= q.possible - 1e-9) fullQuestions += 1;
    else if (q.earned > 0) partialQuestions += 1;
    else wrongQuestions += 1;
    q.parts.forEach((p) => {
      const status = partStatus(p);
      if (status === 'partial') partialParts += 1;
      if (status === 'wrong') wrongParts += 1;
    });
  });
  return {
    score: sum.score,
    total: sum.total,
    score100: normalizeToHundred(sum.score, sum.total),
    percent: sum.percent,
    grade: gradeLabel(sum.percent),
    fullQuestions,
    partialQuestions,
    wrongQuestions,
    correctParts: sum.correctParts,
    partialParts,
    wrongParts,
    unansweredParts: sum.unansweredParts,
  };
}

export interface UnansweredPartRef {
  questionNumber: number;
  partNumber: number;
  /** نص الفرع كنص عادي (بلا LaTeX خام) — لا يكشف أي إجابة. */
  label: string;
}

/**
 * الأجزاء غير المجابة لعرضها في شاشة المراجعة قبل التسليم:
 * رقم السؤال + رقم الفرع + نص الفرع فقط، دون أي إجابات أو تصحيحات.
 */
export function collectUnanswered(questions: ExamQuestion[], answers: AnswerMap): UnansweredPartRef[] {
  const refs: UnansweredPartRef[] = [];
  questions.forEach((q, qi) => {
    q.parts.forEach((part, pi) => {
      if (!partIsAnswered(part, answers[part.id])) {
        refs.push({ questionNumber: qi + 1, partNumber: pi + 1, label: plainMathText(part.prompt) });
      }
    });
  });
  return refs;
}

/** عدّ الأجزاء المجابة/الكلية لشريط التقدم ونص المراجعة. */
export function answeredCount(questions: ExamQuestion[], answers: AnswerMap): { answered: number; total: number } {
  let answered = 0;
  let total = 0;
  questions.forEach((q) =>
    q.parts.forEach((part) => {
      total += 1;
      if (partIsAnswered(part, answers[part.id])) answered += 1;
    }),
  );
  return { answered, total };
}
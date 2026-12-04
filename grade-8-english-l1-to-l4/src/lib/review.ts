/**
 * منطق شاشة المراجعة قبل التسليم: كشف الأسئلة/الأجزاء غير المجابة.
 * لا يعرض أي إجابة صحيحة ولا أي تصحيح ولا أي شرح — الحالة فقط (مُجاب/غير مُجاب).
 */
import { EXAM } from "../data/exam";
import { rawAnswer, type Answers } from "./grade";

export interface UnansweredPart {
  /** معرّف الفرع مثل "5.3". */
  id: string;
  /** رقم المهمة/السؤال. */
  n: number;
  /** عنوان المهمة كما في الاختبار. */
  questionTitle: string;
}

/** كل الأجزاء غير المجابة مرتّبة حسب ظهورها في الاختبار. */
export function unansweredParts(answers: Answers): UnansweredPart[] {
  const out: UnansweredPart[] = [];
  for (const q of EXAM) {
    for (const sp of q.subparts) {
      if (rawAnswer(answers, sp.id) === "") {
        out.push({ id: sp.id, n: q.n, questionTitle: q.title });
      }
    }
  }
  return out;
}

export function countUnanswered(answers: Answers): number {
  return unansweredParts(answers).length;
}

export interface QuestionReadiness {
  n: number;
  title: string;
  answeredCount: number;
  totalCount: number;
  complete: boolean;
  unansweredIds: string[];
}

/** جاهزية كل سؤال: عدد الأجزاء المُجابة والكليّة وقائمة غير المُجاب. */
export function questionReadiness(answers: Answers): QuestionReadiness[] {
  return EXAM.map((q) => {
    const unansweredIds: string[] = [];
    for (const sp of q.subparts) {
      if (rawAnswer(answers, sp.id) === "") unansweredIds.push(sp.id);
    }
    return {
      n: q.n,
      title: q.title,
      answeredCount: q.subparts.length - unansweredIds.length,
      totalCount: q.subparts.length,
      complete: unansweredIds.length === 0,
      unansweredIds,
    };
  });
}

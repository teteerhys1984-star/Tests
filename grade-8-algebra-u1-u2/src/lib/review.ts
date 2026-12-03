/**
 * منطق شاشة المراجعة قبل التسليم: كشف الأسئلة/الأجزاء غير المجابة.
 * لا يعرض أي إجابة صحيحة ولا أي تصحيح — الحالة فقط (مُجاب/غير مُجاب).
 */
import { QUESTIONS, type Item } from "../data/exam";
import { isAnswered, type Answers } from "./grade";
import { partTitle } from "./report";

export interface UnansweredPart {
  itemId: string;
  questionId: number;
  questionTag: string;
  /** حرف الجزء (أ/ب/ج/د) كما في ورقة المصدر. */
  letter: string;
  title: string;
}

export interface QuestionReadiness {
  questionId: number;
  tag: string;
  answeredCount: number;
  totalCount: number;
  complete: boolean;
  unanswered: UnansweredPart[];
}

/** كل البنود غير المجابة مرتّبة حسب ظهورها في الاختبار. */
export function unansweredParts(answers: Answers): UnansweredPart[] {
  const out: UnansweredPart[] = [];
  for (const q of QUESTIONS) {
    for (const sp of q.subparts) {
      for (const it of sp.items) {
        if (!isAnswered(it, answers)) {
          out.push({
            itemId: it.id,
            questionId: q.id,
            questionTag: q.tag,
            letter: sp.letter,
            title: partTitle(it),
          });
        }
      }
    }
  }
  return out;
}

export function countUnanswered(answers: Answers): number {
  return unansweredParts(answers).length;
}

/** جاهزية كل سؤال: عدد البنود المُجابة والكليّة وقائمة غير المُجاب. */
export function questionReadiness(answers: Answers): QuestionReadiness[] {
  return QUESTIONS.map((q) => {
    const items: Item[] = q.subparts.flatMap((sp) => sp.items);
    const unanswered: UnansweredPart[] = [];
    for (const sp of q.subparts) {
      for (const it of sp.items) {
        if (!isAnswered(it, answers)) {
          unanswered.push({
            itemId: it.id,
            questionId: q.id,
            questionTag: q.tag,
            letter: sp.letter,
            title: partTitle(it),
          });
        }
      }
    }
    return {
      questionId: q.id,
      tag: q.tag,
      answeredCount: items.length - unanswered.length,
      totalCount: items.length,
      complete: unanswered.length === 0,
      unanswered,
    };
  });
}

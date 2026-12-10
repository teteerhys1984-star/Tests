import type { AnswerStatus, Group, Key, Reference } from "./types";

/** مجموعة كلمات دالة بوزن اختياري. */
export const grp = (w: number, ...a: string[]): Group => ({ a, w });
/** مجموعة كلمات دالة بوزن 1. */
export const G = (...a: string[]): Group => ({ a, w: 1 });

/** يمنع احتساب العبارة إذا سبقها نفي (لا، غير، ليس، بدون، دون). */
export const NEG = "(?<!غير )(?<!لا )(?<!ليس )(?<!بدون )(?<!دون )";

export const UNIT = "الصف الخامس – الفصل الأول – الوحدة الأولى: الطموح والأسماء";
export const LESSON1 = "الدرس الأول: السمكة الذهبية";
export const LESSON2 = "الدرس الثاني: بالرأي والرأي الآخر";
export const LESSON3 = "الدرس الثالث: لغتي";

const JSON_FILE = "src/content/curriculum.json";
const PAGE = "رقم صفحة الكتاب غير متوفر في المستودع؛ يُحدَّد الموضع باسم الملف ومساره.";

export const ref = (
  lesson: string,
  topic: string,
  files: string[],
): Reference => ({ unit: UNIT, lesson, topic, files, page: PAGE });

export const FILE = {
  json: JSON_FILE,
  part1: "scripts/expansions/part1.mjs (نص القاعدة التفصيلي)",
  seed2: "scripts/seed-lesson2.sql (أبيات القصيدة)",
  seed3: "scripts/seed-lesson2-extra-and-lesson3.sql (أبيات القصيدة)",
};

const NOTE: Record<AnswerStatus, string> = {
  official:
    "إجابة معتمدة: وردت نصاً أو مثالاً أو شرحاً أو مفتاح تمرين في المستودع المصدر.",
  suggested:
    "إجابة نموذجية مقترحة: من إعداد الاختبار اعتماداً على قاعدة المستودع أو نصه، وليست إجابة رسمية من الكتاب؛ تُقبل كل إجابة صحيحة تؤدي المعنى.",
};

export function K(
  status: AnswerStatus,
  model: string,
  basis: string,
  explanation: string,
  rubric: string,
  alternatives?: string,
): Key {
  return { status, statusNote: NOTE[status], model, basis, explanation, rubric, alternatives };
}

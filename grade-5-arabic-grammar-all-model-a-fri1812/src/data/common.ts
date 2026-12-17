import type { SourceRef } from "./types";

export const REPO_URL = "https://github.com/jakm92331-debug/Arabic_Curriculum-Full";
export const REPO_FILE_URL = `${REPO_URL}/blob/main/src/content/curriculum.json`;

export const U1 = "الوحدة الأولى: الطموح والأسماء";
export const U2 = "الوحدة الثانية: القيم والقراءة";
export const U3 = "الوحدة الثالثة: العلم سموّ ونجاح";

export const LESSONS = {
  fish: { unit: U1, lesson: "السمكة الذهبية", slug: "grade-5-semester-1-the-golden-fish" },
  opinion: { unit: U1, lesson: "بالرأي والرأي الآخر", slug: "grade-5-s1-opinion-and-other" },
  language: { unit: U1, lesson: "لغتي", slug: "grade-5-s1-my-language" },
  assess1: { unit: U1, lesson: "تقويم الوحدة الأولى", slug: "grade-5-s1-unit1-assessment" },
  inventor: { unit: U2, lesson: "مخترعٌ من بلادي", slug: "grade-5-s1-inventor" },
  knowledge: { unit: U2, lesson: "بالعلم نرتقي", slug: "grade-5-s1-with-knowledge-we-rise" },
  scientists: { unit: U3, lesson: "العلماء الصغار", slug: "grade-5-s1-little-scientists" },
  dream: { unit: U3, lesson: "حلمي حقيقة", slug: "grade-5-s1-my-dream-true" },
  calligraphy: { unit: U3, lesson: "الخط العربي", slug: "grade-5-s1-arabic-calligraphy" },
  assess3: { unit: U3, lesson: "تقويم الوحدة الثالثة", slug: "grade-5-s1-unit3-assessment" },
} as const;

type LessonKey = keyof typeof LESSONS;

export function src(key: LessonKey, rule: string, material: string): SourceRef {
  const l = LESSONS[key];
  return { unit: l.unit, lesson: l.lesson, slug: l.slug, rule, material };
}

// قوائم خيارات مشتركة (تُستعمل في عدة أسئلة كي لا تكشف الخيارات الإجابة)
export const WORD_TYPES = ["فعل ماضٍ", "فعل مضارع", "فعل أمر", "اسم", "حرف"];
export const VERB_STATES = ["مبني", "مرفوع", "منصوب", "مجزوم"];
export const NOUN_STATES = ["مرفوع", "منصوب", "مجرور", "مبني"];
export const SENTENCE_TYPES2 = ["جملة اسمية", "جملة فعلية"];

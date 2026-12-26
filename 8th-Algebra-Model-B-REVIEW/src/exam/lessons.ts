import type { LessonId } from "./types";

export interface LessonInfo {
  id: LessonId;
  unit: number;
  num: number;
  title: string;
  file: string;
  pages: number[];
  skills: string;
}

export const LESSONS: LessonInfo[] = [
  { id: "U1L1", unit: 1, num: 1, title: "الجمع والطرح", file: "src/data/unit1/lesson01.ts", pages: [5, 6, 7], skills: "جمع وطرح الكسور بمقامات متساوية ومختلفة، سلاسل الجمع والطرح" },
  { id: "U1L2", unit: 1, num: 2, title: "الضرب", file: "src/data/unit1/lesson02.ts", pages: [8, 9, 10, 11], skills: "ضرب الكسور، إشارة الجداء، ضرب المقادير الحرفية، النشر والتحليل" },
  { id: "U1L3", unit: 1, num: 3, title: "القسمة", file: "src/data/unit1/lesson03.ts", pages: [12, 13, 14, 15, 16], skills: "المقلوب، القسمة بالضرب بالمقلوب، الأولويات، العبارات المركّبة، النظير والمقلوب" },
  { id: "U1L4", unit: 1, num: 4, title: "تمارين الوحدة الأولى (مراجعة)", file: "src/data/unit1/lesson04.ts", pages: [17, 18, 19, 20, 21, 22, 23, 24], skills: "مسائل وتمارين متنوعة على عمليات الأعداد العادية" },
  { id: "U2L1", unit: 2, num: 1, title: "قوى العدد 10", file: "src/data/unit2/lesson01.ts", pages: [26, 27, 28], skills: "قوى 10 الموجبة والسالبة، الصيغة العشرية والمعيارية" },
  { id: "U2L2", unit: 2, num: 2, title: "قواعد قوى العدد 10", file: "src/data/unit2/lesson02.ts", pages: [29, 30, 31], skills: "الضرب والقسمة والمقلوب وقوة القوة، الحساب بالصيغة a×10^n، الحصر" },
  { id: "U2L3", unit: 2, num: 3, title: "قوى صحيحة لعدد نسبي", file: "src/data/unit2/lesson03.ts", pages: [32, 33, 34], skills: "الأس الصحيح، إشارة القوة، قواعد القوى، الأولويات والتعويض" },
  { id: "U2L4", unit: 2, num: 4, title: "الجذور التربيعية", file: "src/data/unit2/lesson04.ts", pages: [35, 36, 37], skills: "تعريف الجذر التربيعي، جذر الجداء والنسبة، التبسيط" },
  { id: "U2L5", unit: 2, num: 5, title: "تمارين ومسائل الوحدة الثانية (مراجعة)", file: "src/data/unit2/lesson05.ts", pages: [], skills: "تمارين متنوعة على قوى العدد 10 والقوى الصحيحة والجذور (دون ترقيم صفحات)" },
  { id: "U3L1", unit: 3, num: 1, title: "نظير المجموع ونظير الفرق", file: "src/data/unit3/lesson01.ts", pages: [46, 47, 48, 49], skills: "نظير المجموع والفرق وحذف الأقواس المسبوقة بناقص" },
  { id: "U3L2", unit: 3, num: 2, title: "حذف الأقواس", file: "src/data/unit3/lesson02.ts", pages: [50, 51], skills: "الأقواس المسبوقة بـ + أو −، اختبار المساواة بالتعويض" },
  { id: "U3L3", unit: 3, num: 3, title: "اختزال عبارة رمزية", file: "src/data/unit3/lesson03.ts", pages: [52, 53], skills: "الحدود المتشابهة، ضرب الحدود، النشر، حساب القيم" },
];
export const lessonOf = (id: LessonId) => LESSONS.find((l) => l.id === id)!;

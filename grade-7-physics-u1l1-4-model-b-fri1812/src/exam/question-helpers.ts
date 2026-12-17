import type { ExamQuestion, LessonNumber, RichPart } from "./types";

export const x = (tex: string): RichPart => ({ tex });
export const blank = (id: string): RichPart => ({ blank: id });

const lessonMeta = {
  1: { lesson: "الدرس الأول: الحركة والسكون", pages: "3–16", file: "src/content/lessons/unit1/motion-and-rest.ts" },
  2: { lesson: "الدرس الثاني: القوة والحركة", pages: "17–28", file: "src/content/lessons/unit1/force-and-motion.ts" },
  3: { lesson: "الدرس الثالث: القوى على حامل واحد", pages: "29–38", file: "src/content/lessons/unit1/force-on-one-support.ts" },
  4: { lesson: "الدرس الرابع: العمل والاستطاعة", pages: "41–52", file: "src/content/lessons/unit1/work-and-power.ts" },
} as const;

export function source(lesson: LessonNumber, hasFigure = true): ExamQuestion["source"] {
  return {
    unit: "الوحدة الأولى: الحركة والتحريك",
    ...lessonMeta[lesson],
    origin: "مسألة تقييمية جديدة الصياغة والقيم، مبنية فقط على مفاهيم الدرس وقوانينه؛ ليست مسألة منقولة من الكتاب ولا قيماً منسوبة إليه.",
    figureNote: hasFigure
      ? "الرسم تعليمي جديد أُنشئ بصيغة SVG لهذا التقييم، وليس صورة أو قياساً منقولاً من الكتاب."
      : "لا يعتمد السؤال على رسم.",
  };
}

export const calcRubric = (marks: 3 | 4, withDirection = false) => {
  if (marks === 3) {
    return [
      { item: "القانون أو العلاقة الصحيحة", marks: 1 },
      { item: "التعويض الصحيح بالمعطيات", marks: 0.5 },
      { item: "القيمة العددية الصحيحة", marks: 1 },
      { item: "الوحدة الصحيحة", marks: 0.5 },
    ];
  }
  return withDirection
    ? [
        { item: "قانون المحصلة المناسب للجهتين", marks: 1 },
        { item: "التعويض وطرح الشدتين", marks: 1 },
        { item: "قيمة شدة المحصلة", marks: 1 },
        { item: "وحدة القوة", marks: 0.5 },
        { item: "جهة المحصلة", marks: 0.5 },
      ]
    : [
        { item: "القانون أو العلاقة الصحيحة", marks: 1 },
        { item: "التعويض الصحيح بالمعطيات", marks: 1 },
        { item: "القيمة العددية الصحيحة", marks: 1 },
        { item: "الوحدة الصحيحة", marks: 1 },
      ];
};

export const equalRubric = (labels: string[], marks: number) =>
  labels.map((item) => ({ item, marks: marks / labels.length }));

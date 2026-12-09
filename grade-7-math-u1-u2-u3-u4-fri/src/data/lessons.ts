import type { LessonMeta } from "../types";

export const UNITS = [
  { id: 1, title: "الأعداد والعمليات" },
  { id: 2, title: "العبارات الجبرية والمعادلات" },
  { id: 3, title: "متوازيات الأضلاع" },
  { id: 4, title: "التناظر" },
];

export const LESSONS: LessonMeta[] = [
  { id: 1, unitId: 1, title: "الأعداد الطبيعية", sourcePage: 3, contentRef: "lesson-1.json", assessmentRef: "assessments/natural-numbers.json", practiceRef: "practice/natural-numbers.json" },
  { id: 2, unitId: 1, title: "الأعداد الصحيحة (الجمع والطرح)", sourcePage: 5, contentRef: "lesson-2.json", assessmentRef: "assessments/integers-add-sub.json", practiceRef: "practice/integers-add-sub.json" },
  { id: 3, unitId: 1, title: "الأعداد الصحيحة (الضرب والقسمة)", sourcePage: 10, contentRef: "lesson-3.json", assessmentRef: "assessments/integers-mul-div.json", practiceRef: "practice/integers-mul-div.json" },
  { id: 4, unitId: 1, title: "الأعداد العادية", sourcePage: 13, contentRef: "lesson-4.json", assessmentRef: "assessments/rational-numbers.json", practiceRef: "practice/rational-numbers.json" },
  { id: 5, unitId: 1, title: "العمليات على الأعداد العادية", sourcePage: 15, contentRef: "lesson-5.json", assessmentRef: "assessments/operations-rational.json", practiceRef: "practice/operations-rational.json" },
  { id: 6, unitId: 1, title: "الأعداد العادية ومعلّم المستوي", sourcePage: 20, contentRef: "lesson-6.json", assessmentRef: "assessments/coordinate-plane.json", practiceRef: "practice/coordinate-plane.json" },
  { id: 7, unitId: 2, title: "العبارات الجبرية", sourcePage: 28, contentRef: "lesson-7.json", assessmentRef: "assessments/algebraic-expressions.json", practiceRef: "practice/algebraic-expressions.json" },
  { id: 8, unitId: 2, title: "حل المعادلات", sourcePage: 36, contentRef: "lesson-8.json", assessmentRef: "assessments/solving-equations.json", practiceRef: "practice/solving-equations.json" },
  { id: 9, unitId: 3, title: "متوازي الأضلاع ومركز التناظر", sourcePage: 41, contentRef: "lesson-9.json", assessmentRef: "assessments/parallelogram-symmetry.json", practiceRef: "practice/parallelogram-symmetry.json" },
  { id: 10, unitId: 3, title: "مساحة متوازي الأضلاع", sourcePage: 46, contentRef: "lesson-10.json", assessmentRef: "assessments/parallelogram-area.json", practiceRef: "practice/parallelogram-area.json" },
  { id: 11, unitId: 3, title: "مستقيمان متوازيان وثالث قاطع", sourcePage: 49, contentRef: "lesson-11.json", assessmentRef: "assessments/parallel-lines-transversal.json", practiceRef: "practice/parallel-lines-transversal.json" },
  { id: 12, unitId: 3, title: "الانتقال من الشكل الرباعي إلى متوازي الأضلاع", sourcePage: 55, contentRef: "lesson-12.json", assessmentRef: "assessments/parallelogram-tests.json", practiceRef: "practice/parallelogram-tests.json" },
  { id: 13, unitId: 3, title: "حالات خاصة: مستطيل، معين، مربع", sourcePage: 59, contentRef: "lesson-13.json", assessmentRef: "assessments/special-parallelograms.json", practiceRef: "practice/special-parallelograms.json" },
  { id: 14, unitId: 4, title: "التناظر المركزي", sourcePage: 68, contentRef: "lesson-14.json", assessmentRef: "assessments/central-symmetry.json", practiceRef: "practice/central-symmetry.json" },
  { id: 15, unitId: 4, title: "إيجاد النظير بالنسبة إلى نقطة", sourcePage: 71, contentRef: "lesson-15.json", assessmentRef: "assessments/point-image.json", practiceRef: "practice/point-image.json" },
  { id: 16, unitId: 4, title: "مركز ومحور التناظر", sourcePage: 75, contentRef: "lesson-16.json", assessmentRef: "assessments/center-axis.json", practiceRef: "practice/center-axis.json" },
];

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
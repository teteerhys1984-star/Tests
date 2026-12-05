import type { Question } from "../lib/types";
import { examTotal } from "../lib/grading";
import { Q1, Q2, Q3, Q4, Q5 } from "./exam1";
import { Q6, Q7, Q8, Q9, Q10 } from "./exam2";

export { LESSONS, UNIT_TITLES } from "./exam1";

/** ترتيب الأسئلة ممزوج عمداً بين الحساب والجبر والهندسة — ليس بترتيب الوحدات. */
export const QUESTIONS: Question[] = [Q1, Q2, Q3, Q4, Q5, Q6, Q7, Q8, Q9, Q10];

export const TOTAL_MARKS = examTotal(QUESTIONS);

export const EXAM_META = {
  subject: "الرياضيات",
  grade: "الصف السابع الأساسي",
  curriculum: "المنهاج السوري",
  scope: "الوحدات الأولى والثانية والثالثة",
  questionCount: QUESTIONS.length,
  branchCount: QUESTIONS.reduce((s, q) => s + q.branches.length, 0),
  partCount: QUESTIONS.reduce((s, q) => s + q.branches.reduce((t, b) => t + b.parts.length, 0), 0),
  totalMarks: TOTAL_MARKS,
  durationMin: 45,
};

import type { Question } from "../lib/types";
import { U1A, U1B, U1C, U1D, U2A, U2B, U2C } from "./q12";
import { U3A, U3B, U3C, U3D } from "./q3";
import { U4A, U4B, U5A, U5B } from "./q45";

// ترتيب العرض مخلوط عمدًا: لا يتبع ترتيب الوحدات ولا الدروس
const ORDER = [U3A, U1B, U5A, U2A, U4A, U1C, U3B, U2B, U5B, U3C, U1D, U4B, U2C, U3D, U1A];
export const QUESTIONS: Question[] = ORDER;
export const TOTAL_PARTS = QUESTIONS.reduce((s, q) => s + q.parts.length, 0);
export const TOTAL_MARKS = QUESTIONS.reduce((s, q) => s + q.parts.reduce((t, p) => t + p.marks, 0), 0);
export const TITLE = "اختبار الرياضيات – الصف السابع – الوحدات الأولى إلى الخامسة (الدروس المحددة)";
export * from "./registry";

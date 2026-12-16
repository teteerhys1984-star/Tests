import { q1, q2, q3, q4 } from './qa';
import { q5, q6, q7, q8 } from './qb';
import { q9, q10 } from './qc';
import { KEYS } from './build';
import type { QuestionDef } from './types';

// الترتيب مخلوط عن قصد: كهرباء ← متلاقية ← متوازية ← كهرباء ← متلاقية ← متوازية ← متلاقية ← كهرباء ← متلاقية ← متوازية
export const QUESTIONS: QuestionDef[] = [q1, q2, q3, q4, q5, q6, q7, q8, q9, q10];
export { KEYS };

export const TOTAL_MARKS = QUESTIONS.reduce((a, q) => a + q.marks, 0);
export const TOTAL_PARTS = QUESTIONS.reduce((a, q) => a + q.parts.length, 0);
export const EXAM_TITLE = 'اختبار الفيزياء – الصف الثامن – الوحدة الأولى والدرس الأول من الوحدة الثانية';

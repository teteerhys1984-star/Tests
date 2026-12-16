import type { Question, Part } from '../lib/template';
import { QA } from './examA';
import { QB } from './examB';

export const EXAM: Question[] = [...QA, ...QB].sort((a, b) => a.id - b.id);
export const ALL_PARTS: { q: Question; p: Part; label: string }[] = EXAM.flatMap((q) =>
  q.parts.map((p, i) => ({ q, p, label: ['أ', 'ب', 'ج'][i] }))
);
export const TOTAL_MARKS = EXAM.reduce((s, q) => s + q.marks, 0);
export const partLabel = (p: Part) => ['أ', 'ب', 'ج'][p.id.charCodeAt(p.id.length - 1) - 97];

import { KEYS } from '../data/exam';
import { QUESTIONS } from '../data/exam';
import type { Answer, Answers, FieldDef, FieldKey } from '../data/types';

export type Status = 'correct' | 'partial' | 'wrong' | 'blank';
export interface FieldResult {
  id: string;
  earned: number;
  max: number;
  status: Status;
  note?: string;
  hits?: string[]; // معايير التفسير المتحققة
}
export interface PartResult {
  id: string;
  earned: number;
  max: number;
  status: Status;
  fields: FieldResult[];
}
export interface QResult {
  id: string;
  earned: number;
  max: number;
  parts: PartResult[];
}
export interface Graded {
  total: number;
  max: number;
  percent: number;
  questions: QResult[];
  counts: { correct: number; partial: number; wrong: number; blank: number };
  fieldMap: Record<string, FieldResult>;
}

// ---------- تطبيع النص العربي والأرقام ----------
const DIG: Record<string, string> = {};
'٠١٢٣٤٥٦٧٨٩'.split('').forEach((c, i) => (DIG[c] = String(i)));
'۰۱۲۳۴۵۶۷۸۹'.split('').forEach((c, i) => (DIG[c] = String(i)));
const SUPM: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };

export function normAr(s: string): string {
  return s
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[٠-٩۰-۹]/g, (c) => DIG[c])
    .toLowerCase();
}

export function parseNumber(raw: string): number {
  if (typeof raw !== 'string') return NaN;
  let t = raw.trim();
  if (!t) return NaN;
  t = [...t].map((c) => DIG[c] ?? SUPM[c] ?? c).join('');
  t = t.replace(/[−–—]/g, '-').replace(/٫/g, '.').replace(/٬/g, '').replace(/\s+/g, '');
  if (t.includes(',') && !t.includes('.')) t = t.replace(',', '.');
  t = t.replace(/[×xX*]10\^?\(?([+-]?\d+)\)?$/, 'e$1');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return NaN;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
}

const close = (a: number, b: number, tol: number) => Math.abs(a - b) <= Math.max(Math.abs(b) * tol, 1e-12);
const floorHalf = (x: number) => Math.floor(x * 2 + 1e-9) / 2;

export function isBlank(def: FieldDef, a: Answer | undefined): boolean {
  if (a === undefined || a === null) return true;
  switch (def.type) {
    case 'choice':
      return typeof a !== 'string' || a === '';
    case 'num':
      return typeof a !== 'object' || Array.isArray(a) || !String((a as { v: string }).v ?? '').trim();
    case 'text':
      return typeof a !== 'string' || !a.trim();
    case 'order':
      return !Array.isArray(a);
  }
}

function unitFactor(def: Extract<FieldDef, { type: 'num' }>, u: string): number {
  if (!def.units) return 1;
  return def.units.find((x) => x.u === u)?.f ?? def.units[0].f;
}

export function studentSI(def: FieldDef, a: Answer | undefined): number {
  if (def.type !== 'num' || isBlank(def, a)) return NaN;
  const x = a as { v: string; u: string };
  const n = parseNumber(x.v);
  return Number.isNaN(n) ? NaN : n * unitFactor(def, x.u);
}

function gradeField(def: FieldDef, key: FieldKey, a: Answer | undefined, getNum: (id: string) => number): FieldResult {
  const base = { id: def.id, max: def.marks };
  if (isBlank(def, a)) return { ...base, earned: 0, status: 'blank' };
  const finish = (earned: number, note?: string, hits?: string[]): FieldResult => ({
    ...base,
    earned,
    status: earned >= def.marks - 1e-9 ? 'correct' : earned > 0 ? 'partial' : 'wrong',
    note,
    hits,
  });

  if (def.type === 'choice' && key.type === 'choice') return finish(a === key.answer ? def.marks : 0);

  if (def.type === 'num' && key.type === 'num') {
    const v = studentSI(def, a);
    if (Number.isNaN(v)) return finish(0, 'قيمة غير مفهومة');
    const tol = key.tol ?? 0.015;
    const cmp = (x: number) => (key.abs ? close(Math.abs(v), Math.abs(x), tol) : close(v, x, tol));
    if (cmp(key.answer)) return finish(def.marks);
    if (key.ecf) {
      const e = key.ecf(getNum);
      if (e !== null && Number.isFinite(e) && close(v, e, tol)) return finish(def.marks, key.ecfNote ?? 'مقبولة لاتساقها مع إجاباتك السابقة');
    }
    for (const p of key.partials ?? []) if (cmp(p.value)) return finish(Math.min(p.marks, def.marks), p.note);
    return finish(0);
  }

  if (def.type === 'text' && key.type === 'text') {
    const text = normAr(String(a));
    let earned = 0;
    const hits: string[] = [];
    for (const c of key.criteria) {
      const ok = c.all.every((re) => new RegExp(normAr(re)).test(text));
      if (ok) {
        earned += c.marks;
        hits.push(c.id);
      }
    }
    return finish(Math.min(earned, def.marks), undefined, hits);
  }

  if (def.type === 'order' && key.type === 'order') {
    const arr = a as string[];
    const n = key.correct.length;
    const right = key.correct.filter((k, i) => arr[i] === k).length;
    return finish(floorHalf((def.marks * right) / n), `${right} من ${n} في موضعها الصحيح`);
  }
  return finish(0);
}

export function gradeAll(answers: Answers, overrides: Record<string, number> = {}): Graded {
  const getNum = (id: string): number => {
    for (const q of QUESTIONS)
      for (const p of q.parts) {
        const f = p.fields.find((x) => x.id === id);
        if (f) return studentSI(f, answers[id]);
      }
    return NaN;
  };
  const fieldMap: Record<string, FieldResult> = {};
  const counts = { correct: 0, partial: 0, wrong: 0, blank: 0 };
  let total = 0;
  let max = 0;
  const questions: QResult[] = QUESTIONS.map((q) => {
    const parts = q.parts.map((p) => {
      const pk = KEYS[p.id];
      const fields = p.fields.map((f) => {
        let res = gradeField(f, pk.fields[f.id], answers[f.id], getNum);
        if (overrides[f.id] !== undefined && res.status !== 'blank') {
          const e = Math.max(0, Math.min(f.marks, overrides[f.id]));
          res = { ...res, earned: e, status: e >= f.marks - 1e-9 ? 'correct' : e > 0 ? 'partial' : 'wrong', note: 'علامة معدّلة من المعلم' };
        }
        fieldMap[f.id] = res;
        return res;
      });
      const earned = fields.reduce((s, f) => s + f.earned, 0);
      const pmax = fields.reduce((s, f) => s + f.max, 0);
      const allBlank = fields.every((f) => f.status === 'blank');
      const status: Status = allBlank ? 'blank' : earned >= pmax - 1e-9 ? 'correct' : earned > 0 ? 'partial' : 'wrong';
      counts[status]++;
      return { id: p.id, earned, max: pmax, status, fields } as PartResult;
    });
    const earned = parts.reduce((s, p) => s + p.earned, 0);
    const qmax = parts.reduce((s, p) => s + p.max, 0);
    total += earned;
    max += qmax;
    return { id: q.id, earned, max: qmax, parts };
  });
  return { total, max, percent: max ? (total / max) * 100 : 0, questions, counts, fieldMap };
}

export const fmt = (n: number) => (Math.round(n * 100) / 100).toString();

export function partAnswered(partId: string, answers: Answers): 'none' | 'some' | 'all' {
  const q = QUESTIONS.flatMap((x) => x.parts).find((p) => p.id === partId)!;
  const b = q.fields.map((f) => isBlank(f, answers[f.id]));
  if (b.every(Boolean)) return 'none';
  if (b.some(Boolean)) return 'some';
  return 'all';
}

/** تقدير لفظي للنسبة المئوية — مطابق للاعتماد في الاختبارات السابقة (grade5-math-unit1). */
export function gradeLabelAr(percent: number): string {
  if (percent >= 95) return 'ممتاز';
  if (percent >= 85) return 'جيد جداً';
  if (percent >= 75) return 'جيد';
  if (percent >= 65) return 'مقبول';
  if (percent >= 50) return 'ضعيف';
  return 'يحتاج إلى دعم';
}

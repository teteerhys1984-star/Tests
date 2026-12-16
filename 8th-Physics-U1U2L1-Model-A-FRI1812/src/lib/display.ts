import type { Answer, FieldDef, FieldKey } from '../data/types';
import { toPlain } from './math';

/** عرض إجابة الطالب كنص (ملخص نصي بسيط يصلح للتقرير وللعرض) */
export function studentAnswerPlain(def: FieldDef, a: Answer | undefined): string {
  if (a === undefined) return 'لم تُجب';
  if (def.type === 'choice') {
    const o = def.options.find((x) => x.k === a);
    if (!o) return 'لم تُجب';
    const body = o.fig ? `الشكل ${o.k}` : toPlain(o.t ?? '');
    return def.letters ? `${o.k}) ${body}` : body;
  }
  if (def.type === 'num') {
    const x = a as { v: string; u: string };
    if (!String(x?.v ?? '').trim()) return 'لم تُجب';
    const unit = def.units ? x.u || def.units[0].u : def.unit ? toPlain(`$${def.unit}$`) : '';
    return `${x.v.trim()} ${unit}`.trim();
  }
  if (def.type === 'text') return String(a).trim() || 'لم تُجب';
  if (def.type === 'order') {
    const arr = a as string[];
    return arr.map((k, i) => `${i + 1}) ${toPlain(def.items.find((it) => it.k === k)?.t ?? '')}`).join(' ← ');
  }
  return '';
}

export function correctAnswerPlain(def: FieldDef, key: FieldKey): string {
  if (def.type === 'choice' && key.type === 'choice') {
    const o = def.options.find((x) => x.k === key.answer)!;
    const body = o.fig ? `الشكل ${o.k}` : toPlain(o.t ?? '');
    return def.letters ? `${o.k}) ${body}` : body;
  }
  if (def.type === 'num' && key.type === 'num') return toPlain(key.shown);
  if (def.type === 'text' && key.type === 'text') return toPlain(key.model);
  if (def.type === 'order' && key.type === 'order') return key.correct.map((k, i) => `${i + 1}) ${toPlain(def.items.find((it) => it.k === k)?.t ?? '')}`).join(' ← ');
  return '';
}

export const marksWord = (n: number): string => {
  if (n === 0.5) return 'نصف علامة';
  if (n === 1) return 'علامة واحدة';
  if (n === 2) return 'علامتان';
  if (n >= 3 && n <= 10 && Number.isInteger(n)) return `${n} علامات`;
  return `${n} علامة`;
};

export const statusLabel: Record<string, string> = {
  correct: 'صحيحة',
  partial: 'صحيحة جزئياً',
  wrong: 'خاطئة',
  blank: 'غير مجابة',
};

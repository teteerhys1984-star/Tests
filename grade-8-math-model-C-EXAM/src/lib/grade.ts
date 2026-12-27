/**
 * محرّك التصحيح — نظام معايير مرن لكل سؤال فرعي.
 *
 * كل سؤال يُعرَّف في `data/keys.ts` بمجموعة معايير، ولكل معيار «فحص» يصف كيف
 * تُقبل إجابة الطالب: قيمة عددية (مع قبول الصيغ المكافئة والوحدات)، أو عبارة
 * جبرية مكافئة، أو صيغة مطلوبة (كسر مختزل / قوة للعدد 10 / صيغة معيارية /
 * جذر مبسّط)، أو كلمات مفتاحية للبراهين والتعليلات، أو طول مع وحدة.
 *
 * كل فحص يُعيد true/false، فيُضرب وزن المعيار في النتيجة. ويبقى بالإمكان للمعلم
 * تعديل درجة كل معيار يدويًا من منطقة المعلم.
 */
import { LESSONS, TOTAL_MARKS, items, partId, type Item } from "../data/exam";
import { KEYS, type Check, type ItemKey } from "../data/keys";
import { checkForm, latexToPlain, nearlyEqual, parseExpr, sampleValues, sameValues } from "./mathExpr";

export type Answers = Record<string, string>;

export type FieldStatus = "correct" | "partial" | "wrong" | "empty";

export interface FieldResult {
  id: string;
  label: string;
  marks: number;
  earned: number;
  status: FieldStatus;
  raw: string;
}

export type ItemStatus = "full" | "partial" | "wrong" | "empty";

export interface ItemResult {
  n: number;
  main: 0 | 1 | 2;
  max: number;
  earned: number;
  status: ItemStatus;
  fields: FieldResult[];
  criteria: number[];
}

export interface LessonResult {
  title: string;
  awarded: number;
  max: number;
}

export interface ExamResult {
  total: number;
  max: number;
  percent: number;
  counts: { correct: number; partial: number; wrong: number; empty: number };
  lessons: LessonResult[];
  items: ItemResult[];
}

/* ─────────────────────── تطبيع النص والكشف عن الأرقام ─────────────────────── */

export function clean(s: string): string {
  return latexToPlain(s)
    .toLowerCase()
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\sًٌٍَُِّْـ̂]/g, "")
    .replace(/[−–—‐‑﹣－]/g, "-")
    .replace(/[×·⋅∙✕✖⨯]/g, "*")
    .replace(/[÷∕⁄]/g, "/")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/٫/g, ".")
    .replace(/\|\|/g, "∥");
}

/** مقاطع الإجابة عند علامات المساواة: «خطوة = خطوة = نتيجة» */
function segments(raw: string): string[] {
  const parts = raw
    .split(/[=؛;]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length ? parts : [raw.trim()];
}

const UNIT_SCALE: Record<string, number> = { mm: 0.1, cm: 1, m: 100, km: 100000 };

/** هل يعبّر المقطع عن القيمة العددية n؟ (تُقبل الصيغ المكافئة) */
function numSegment(seg: string, target: number, form?: string): boolean {
  const p = parseExpr(seg, false);
  if (!p.ok) return false;
  const v = sampleValues(p.ast, false);
  if (!v || v.length !== 1 || !Number.isFinite(v[0])) return false;
  if (!nearlyEqual(v[0], target)) return false;
  if (form && !checkForm(p.ast, form)) return false;
  return true;
}

function numOk(raw: string, target: number, form?: string): boolean {
  if (!raw.trim() || raw.length > 400) return false;
  return segments(raw).some((seg) => numSegment(seg, target, form));
}

/** الطول: تُقبل الوحدة cm افتراضًا وتُحوَّل غيرها إلى cm */
function lenOk(raw: string, target: number): boolean {
  if (!raw.trim() || raw.length > 400) return false;
  for (const seg of segments(raw)) {
    const m = seg.match(/^(.*?)\s*(mm|cm|km|m)$/);
    if (m) {
      const scale = UNIT_SCALE[m[2] as keyof typeof UNIT_SCALE];
      if (scale !== undefined && numSegment(m[1] ?? "", target / scale)) return true;
    } else if (numSegment(seg, target)) {
      return true;
    }
  }
  return false;
}

/** التعبير الجبري: يكفي التكافؤ عند نقاط العيّنة (يستقبل الصيغ المرادفة) */
function exprOk(raw: string, expr: string, plain?: boolean): boolean {
  if (!raw.trim() || raw.length > 400) return false;
  if (plain && /[()]/.test(raw)) return false;
  const a = parseExpr(raw, true);
  const b = parseExpr(expr, true);
  if (!a.ok || !b.ok) return false;
  return sameValues(sampleValues(a.ast, true), sampleValues(b.ast, true));
}

function contains(raw: string, phrase: string): boolean {
  const r = clean(raw);
  const p = clean(phrase);
  return !!p && r.includes(p);
}

function textOk(raw: string, phrases: string[]): boolean {
  return phrases.some((p) => contains(raw, p));
}

function allOk(raw: string, phrases: string[]): boolean {
  return phrases.every((p) => contains(raw, p));
}

function groupsOk(raw: string, groups: string[][]): boolean {
  return groups.every((g) => textOk(raw, g));
}

/** تنفيذ فحص واحد على إجابة خام */
export function runCheck(check: Check, raw: string): boolean {
  if (!raw.trim()) return false;
  switch (check.kind) {
    case "mcq":
      return Array.isArray(check.correct)
        ? check.correct.includes(Number(raw.trim()))
        : raw.trim() === String(check.correct);
    case "num":
      return numOk(raw, check.value, check.form);
    case "len":
      return lenOk(raw, check.value);
    case "expr":
      return exprOk(raw, check.expr, check.plain);
    case "text":
      return textOk(raw, check.any);
    case "all":
      return allOk(raw, check.all);
    case "groups":
      return groupsOk(raw, check.groups);
  }
}

/* ─────────────────────── بناء النتيجة ─────────────────────── */

const itemAnswers = (item: Item, answers: Answers) =>
  item.fields.map((_, j) => answers[partId(item.n, j)] ?? "");

function fieldMarks(k: ItemKey, j: number) {
  return k.fieldCriteria[j].reduce((s, c) => s + k.weights[c], 0);
}

function fieldStatus(earned: number, marks: number, raw: string): FieldStatus {
  if (!raw.trim()) return "empty";
  if (earned >= marks) return "correct";
  return earned > 0 ? "partial" : "wrong";
}

/** يبني النتيجة كاملة من درجات المعايير (تسمح بتعديل المعلم) */
export function makeResult(criteria: number[][], answers: Answers = {}): ExamResult {
  let total = 0;
  const counts = { correct: 0, partial: 0, wrong: 0, empty: 0 };
  const lessonTotals = LESSONS.map((l) => ({ title: l.title, awarded: 0, max: l.max }));

  const resultItems: ItemResult[] = items.map((item, i) => {
    const k = KEYS[i];
    const raws = itemAnswers(item, answers);
    const fields: FieldResult[] = k.fieldCriteria.map((group, j) => {
      const awarded = group.reduce((s, c) => s + (criteria[i]?.[c] ?? 0), 0);
      const marks = fieldMarks(k, j);
      const earned = Math.max(0, Math.min(marks, awarded));
      return {
        id: partId(item.n, j),
        label: item.fields[j],
        marks,
        earned,
        status: fieldStatus(earned, marks, raws[j]),
        raw: raws[j],
      };
    });
    const earned = fields.reduce((s, x) => s + x.earned, 0);
    const max = fields.reduce((s, x) => s + x.marks, 0);
    const anyAnswered = fields.some((f) => f.status !== "empty");
    const status: ItemStatus = !anyAnswered
      ? "empty"
      : earned >= max
        ? "full"
        : earned > 0
          ? "partial"
          : "wrong";
    counts[status === "full" ? "correct" : status] += 1;
    total += earned;
    lessonTotals[item.main].awarded += earned;
    return { n: item.n, main: item.main, max, earned, status, fields, criteria: criteria[i] };
  });

  return {
    total,
    max: TOTAL_MARKS,
    percent: Math.round((total / TOTAL_MARKS) * 1000) / 10,
    counts,
    lessons: lessonTotals,
    items: resultItems,
  };
}

/** التصحيح الكامل: يحسب درجات المعايير ثم يبني النتيجة. */
export function gradeExam(answers: Answers): ExamResult {
  const criteria = items.map((item, i) => {
    const raws = itemAnswers(item, answers);
    return KEYS[i].checks.map((check, c) => {
      // المعيار يُقيَّم من الحقول المرتبطة به؛ يكفي تحققه في أحدها
      const group = KEYS[i].fieldCriteria.findIndex((g) => g.includes(c));
      const raw = group >= 0 ? raws[group] ?? "" : "";
      return runCheck(check, raw) ? KEYS[i].weights[c] : 0;
    });
  });
  return makeResult(criteria, answers);
}

/** الحالة الحالية لكل حقل (للتنقل والمراجعة قبل التسليم) */
export function answeredCount(answers: Answers): number {
  return items.reduce(
    (s, item) => s + (itemAnswers(item, answers).every((v) => v.trim()) ? 1 : 0),
    0,
  );
}

export function missingParts(answers: Answers): { n: number; fields: string[] }[] {
  return items
    .map((item) => ({
      n: item.n,
      fields: item.fields.filter((_, j) => !(itemAnswers(item, answers)[j] ?? "").trim()),
    }))
    .filter((x) => x.fields.length > 0);
}

export function fmtMarks(n: number): string {
  if (n === 1) return "علامة واحدة";
  if (n === 2) return "علامتان";
  const rounded = Math.round(n * 100) / 100;
  return `${rounded} علامة`;
}

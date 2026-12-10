import type { FieldDef, Part, Question } from "../data/types";
import type { Answers, AnswerValue, AttemptQuestionRow } from "./store";

/* ---------- تطبيع الأرقام (يقبل الأرقام العربية والفارزية والفواصل) ---------- */

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function normalizeDigits(value: string): string {
  let out = "";
  for (const ch of value) {
    const ai = ARABIC_DIGITS.indexOf(ch);
    const fi = FA_DIGITS.indexOf(ch);
    if (ai >= 0) out += String(ai);
    else if (fi >= 0) out += String(fi);
    else out += ch;
  }
  return out.replace(/[٬,\s\u00a0]/g, "").replace(/٫/g, ".").replace(/^\+/, "");
}

export function parseNum(raw: string): number | undefined {
  let n = raw.trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/٫/g, ".").replace(/٬/g, ",");
  // Equivalent fraction forms are accepted for numeric fields, e.g. 1/2 = 0.5.
  const fraction = n.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (fraction) {
    const denominator = Number(fraction[2]);
    return denominator ? Number(fraction[1]) / denominator : undefined;
  }
  const mixed = n.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const denominator = Number(mixed[3]);
    if (!denominator) return undefined;
    const whole = Number(mixed[1]);
    const sign = whole < 0 ? -1 : 1;
    return whole + sign * Number(mixed[2]) / denominator;
  }
  n = n.replace(/[٬,\s\u00a0]/g, "");
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(n)) return undefined;
  const v = Number(n);
  return Number.isFinite(v) ? v : undefined;
}

const EPS = 1e-9;

function fieldMatches(def: FieldDef, raw: string | undefined): boolean {
  if (!raw) return false;
  const v = parseNum(raw);
  if (v === undefined) return false;
  return def.accept.some((a) => Math.abs(a - v) < EPS);
}

/* ---------- التصحيح ---------- */

export type PartStatus = "correct" | "partial" | "wrong" | "blank";

export interface PartResult {
  partId: string;
  status: PartStatus;
  earned: number;
  partialNote?: string;
}

export function isAnswered(part: Part, value: AnswerValue | undefined): boolean {
  if (!value) return false;
  if (part.kind === "mcq") return Boolean(value.choice);
  return (part.fields ?? []).some((f) => (value.fields?.[f.key] ?? "").trim() !== "");
}

export function gradePart(part: Part, value: AnswerValue | undefined): PartResult {
  if (!isAnswered(part, value)) return { partId: part.id, status: "blank", earned: 0 };

  if (part.kind === "mcq") {
    const opt = (part.options ?? []).find((o) => o.key === value?.choice);
    const ok = Boolean(opt?.correct);
    return { partId: part.id, status: ok ? "correct" : "wrong", earned: ok ? part.marks : 0 };
  }

  const allOk = (part.fields ?? []).every((f) => fieldMatches(f, value?.fields?.[f.key]));
  if (allOk) return { partId: part.id, status: "correct", earned: part.marks };

  for (const p of part.partials ?? []) {
    if (Object.keys(p.values).length === 0) continue;
    const match = Object.entries(p.values).every(([key, expected]) => {
      const v = parseNum(value?.fields?.[key] ?? "");
      return v !== undefined && Math.abs(v - expected) < EPS;
    });
    if (match) {
      return { partId: part.id, status: "partial", earned: p.award, partialNote: p.note };
    }
  }
  return { partId: part.id, status: "wrong", earned: 0 };
}

export interface GradeSummary {
  total: number;
  counts: { correct: number; partial: number; wrong: number; blank: number };
  perPart: Record<string, PartResult>;
  perQuestion: AttemptQuestionRow[];
}

export function gradeAll(questions: Question[], answers: Answers): GradeSummary {
  const perPart: Record<string, PartResult> = {};
  const counts = { correct: 0, partial: 0, wrong: 0, blank: 0 };
  let total = 0;
  const perQuestion: AttemptQuestionRow[] = [];

  for (const q of questions) {
    let qEarned = 0;
    let qMarks = 0;
    const rows: AttemptQuestionRow["parts"] = [];
    for (const part of q.parts) {
      const result = gradePart(part, answers[part.id]);
      perPart[part.id] = result;
      counts[result.status] += 1;
      total += result.earned;
      qEarned += result.earned;
      qMarks += part.marks;
      rows.push({
        id: part.id,
        label: part.label,
        marks: part.marks,
        earned: result.earned,
        status: result.status,
        given: formatGivenPlain(part, answers[part.id]),
      });
    }
    perQuestion.push({ q: q.id, marks: qMarks, earned: qEarned, parts: rows });
  }

  return { total, counts, perPart, perQuestion };
}

/* ---------- تنسيق إجابة الطالب للعرض ---------- */

export function formatGivenPlain(part: Part, value: AnswerValue | undefined): string {
  if (!value) return "";
  if (part.kind === "mcq") return value.choice ?? "";
  return (part.fields ?? [])
    .map((f) => (value.fields?.[f.key] ?? "").trim())
    .filter((v) => v !== "")
    .join(" / ");
}

/* ---------- تحويل نص غني إلى نص عادي لتقرير TXT ---------- */

function texToPlain(tex: string): string {
  return tex
    .replace(/\^\{?\\circ\}?/g, "°")
    .replace(/\\circ/g, "°")
    .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\angle\s*/g, "∠")
    .replace(/\\text\{([^{}]*)\}/g, "$1")
    .replace(/\\square/g, "□")
    .replace(/\\neq/g, "≠")
    .replace(/\\ldots/g, "...")
    .replace(/\\[;,]/g, "")
    .replace(/\\quad/g, " ")
    .replace(/\{,\}/g, ",")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function richToPlain(text: string): string {
  return text
    .split(/`([^`]+)`/g)
    .map((seg, i) => (i % 2 === 1 ? texToPlain(seg) : seg))
    .join("");
}

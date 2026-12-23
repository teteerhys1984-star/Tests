import type { Branch } from "../data/questions";
import { answerKey, type Key } from "../data/answers";

export type AnswerValue = unknown;

export interface Sub {
  id: string;
  label: string;
  student: string;
  correct: string;
  ok: boolean;
}

export interface BranchGrade {
  awarded: number;
  max: number;
  answered: boolean;
  subs: Sub[];
  correctCount: number;
  subCount: number;
}

/** الأرقام العربية الهندية → إنجليزية، وتوحيد الفراغات والفاصلة العشرية. */
export function toLatinDigits(s: string): string {
  return s
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function norm(v: unknown): string {
  if (v === null || v === undefined) return "";
  return toLatinDigits(String(v))
    .replace(/\s+/g, "")
    .replace(/\u060c/g, "")
    .replace(/\u066b/g, ".")
    .toLowerCase()
    .trim();
}

export const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * مقارنة إجابة رقمية قد تكون مكتوبة كخطوة حسابية مثل «27 − 13 = 14».
 * يُقبل أي تعبير حسابي صحيح يؤدي إلى القيمة الصحيحة.
 */
export function eqNum(raw: unknown, expected: string): boolean {
  // فواصل الآلاف «100,000» وصيغة القوة «10^5» كتابتان مكافئتان للعدد نفسه
  const s = norm(raw)
    .replace(/(\d),(?=\d{3}(?!\d))/g, "$1")
    .replace(/10(?:\^5|⁵)(?!\d)/g, "100000");
  if (!s) return false;
  const exp = norm(expected);
  if (s === exp) return true;
  const cleaned = s
    .replace(/[\u0600-\u06FF]+/g, "")
    .replace(/[\u2212\u2013]/g, "-")
    .replace(/[×x]/g, "*")
    .replace(/\u00f7/g, "/");
  if (cleaned === exp) return true;
  const last = cleaned.split("=").pop() ?? "";
  if (!/^[0-9+\-*/().]+$/.test(last)) return false;
  if (!/[+\-*/]/.test(last)) return Number(last) === Number(exp);
  try {
    const v = Function(`"use strict"; return (${last});`)() as unknown;
    return typeof v === "number" && Math.abs(v - Number(exp)) < 1e-9;
  } catch {
    return false;
  }
}

const asRecord = (v: AnswerValue): Record<string, string> =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, string>) : {};

export function isAnswered(branch: Branch, v: AnswerValue): boolean {
  if (v === undefined || v === null) return false;
  switch (branch.kind) {
    case "mcq":
    case "tf":
      return String(v).length > 0;
    case "number":
      return norm(v).length > 0;
    case "numbers":
    case "table": {
      const r = asRecord(v);
      return (branch.fields ?? []).some((f) => norm(r[f.id]).length > 0);
    }
    case "symbol": {
      const r = asRecord(v);
      return ["A", "Z", "X"].some((k) => norm(r[k]).length > 0);
    }
    case "match": {
      const r = asRecord(v);
      return (branch.rows ?? []).some((_, ri) =>
        (branch.colHeaders ?? []).some((_, ci) => norm(r[`${ri}:${ci}`]).length > 0),
      );
    }
    case "classify": {
      const r = asRecord(v);
      return (branch.items ?? []).some((_, i) => norm(r[String(i)]).length > 0);
    }
    case "dropdowns": {
      const r = asRecord(v);
      return (branch.blanks ?? []).some((_, i) => norm(r[String(i)]).length > 0);
    }
    case "order":
      return Array.isArray(v) && v.length === (branch.items ?? []).length;
  }
}

function keyOf(branch: Branch): Key {
  const k = answerKey[branch.id];
  if (!k) throw new Error("مفتاح إجابة مفقود: " + branch.id);
  return k.answer;
}

/**
 * إجابات مكافئة علمياً لإجابة المفتاح:
 *  · q3b3 الفراغ 2: «خارج النواة» = «حول النواة».
 *  · q10b3 الفراغ 2: «العدد الذري» = «عدد البروتونات» (A = Z + N).
 *  · q11b2: القيم المقيسة 1836 و1839 (وتقريبها 1840) إلى جانب 1860 الواردة في الدرس.
 */
const EQUIVALENT_BLANKS: Record<string, Record<number, number[]>> = {
  q3b3: { 1: [2] },
  q10b3: { 1: [1] },
};
const EQUIVALENT_VALUES: Record<string, string[]> = {
  q11b2: ["1836", "1839", "1840"],
};

export function grade(branch: Branch, v: AnswerValue): BranchGrade {
  const max = branch.weight;
  // الترتيب الناقص إجابة جزئية تُمنح علامتها، فلا يُعرض «غير مجاب»
  const answered = isAnswered(branch, v) || (branch.kind === "order" && Array.isArray(v) && v.length > 0);
  const subs: Sub[] = [];
  const k = keyOf(branch);

  const push = (id: string, label: string, student: string, correct: string, ok: boolean) =>
    subs.push({ id, label, student, correct, ok });

  switch (k.kind) {
    case "index": {
      const s = answered ? String(v) : "";
      const ok = answered && Number(s) === k.value;
      push("main", "الإجابة", s === "" ? "—" : (branch.options ?? [])[Number(s)] ?? "—", (branch.options ?? [])[k.value] ?? "", ok);
      break;
    }
    case "bool": {
      const s = answered ? String(v) : "";
      const ok = answered && (s === "true") === k.value;
      push("main", "الحكم", s === "" ? "—" : s === "true" ? "صواب" : "خطأ", k.value ? "صواب" : "خطأ", ok);
      break;
    }
    case "text": {
      const ok = answered && [k.value, ...(EQUIVALENT_VALUES[branch.id] ?? [])].some((x) => eqNum(v, x));
      push("main", "القيمة", answered ? String(v) : "—", k.value, ok);
      break;
    }
    case "list": {
      const r = asRecord(v);
      if (branch.kind === "classify") {
        (branch.items ?? []).forEach((item, i) => {
          const raw = r[String(i)];
          const ok = eqNum(raw, k.values[i]);
          push(String(i), item, norm(raw) === "" ? "—" : String(raw), k.values[i], ok);
        });
      } else if (branch.kind === "match") {
        const cols = (branch.colHeaders ?? []).length || 1;
        k.values.forEach((val, i) => {
          const ri = Math.floor(i / cols);
          const ci = i % cols;
          const id = `${ri}:${ci}`;
          const raw = r[id];
          const ok = eqNum(raw, val);
          const label = `${branch.rows?.[ri] ?? ""} — ${branch.colHeaders?.[ci] ?? ""}`;
          push(id, label, norm(raw) === "" ? "—" : String(raw), val, ok);
        });
      } else {
        (branch.fields ?? []).forEach((f, i) => {
          const raw = r[f.id];
          const ok = eqNum(raw, k.values[i]);
          push(f.id, labelOf(branch, f.id, i), norm(raw) === "" ? "—" : String(raw), k.values[i], ok);
        });
      }
      break;
    }
    case "indices": {
      const r = asRecord(v);
      (branch.blanks ?? []).forEach((_, i) => {
        const raw = r[String(i)];
        const has = raw !== undefined && raw !== null && String(raw) !== "";
        const ok =
          has && (Number(raw) === k.values[i] || (EQUIVALENT_BLANKS[branch.id]?.[i] ?? []).includes(Number(raw)));
        const opts = branch.blanks?.[i]?.options ?? [];
        push(String(i), `الفراغ ${i + 1}`, has ? (opts[Number(raw)] ?? "—") : "—", opts[k.values[i]] ?? "", ok);
      });
      break;
    }
    case "symbol": {
      const r = asRecord(v);
      (["A", "Z", "X"] as const).forEach((f) => {
        // حالة الأحرف جزء من الرمز الكيميائي: Cl لا cl ولا CL
        const raw = toLatinDigits(String(r[f] ?? "")).trim();
        const target = f === "X" ? k.X : f === "A" ? k.A : k.Z;
        const ok = raw.length > 0 && (f === "X" ? raw === target : Number(raw) === Number(target));
        const label = f === "A" ? "العدد الكلي A (أعلى)" : f === "Z" ? "العدد الذري Z (أسفل)" : "رمز العنصر";
        push(f, label, raw === "" ? "—" : raw, target, ok);
      });
      break;
    }
    case "order": {
      const seq: number[] = Array.isArray(v) ? (v as number[]) : [];
      (branch.items ?? []).forEach((_item, pos) => {
        const studentIdx = seq[pos];
        const has = studentIdx !== undefined;
        const ok = has && studentIdx === k.values[pos];
        push(
          String(pos),
          `الموضع ${pos + 1}`,
          has ? (branch.items?.[studentIdx] ?? "—") : "—",
          branch.items?.[k.values[pos]] ?? "",
          ok,
        );
      });
      break;
    }
  }

  const correctCount = subs.filter((s) => s.ok).length;
  const subCount = subs.length || 1;
  const awarded = round2((max * correctCount) / subCount);
  return { awarded, max, answered, subs, correctCount, subCount };
}

function labelOf(branch: Branch, id: string, index: number): string {
  if (branch.kind === "table" && branch.headers) {
    const row = Math.floor(index / 3);
    const col = (index % 3) + 1;
    return `${branch.rows?.[row] ?? ""} — ${branch.headers[col] ?? ""}`;
  }
  return branch.fields?.[index]?.label ?? id;
}

/** هل إجابة الفرع صحيحة تماماً (للعدّ في ملخّص النتيجة) */
export function isFull(g: BranchGrade) {
  return g.subCount > 0 && g.correctCount === g.subCount;
}

export function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : String(round2(n));
}

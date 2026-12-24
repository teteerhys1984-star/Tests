import type { AnswerKey, Branch, CalcKey, NumTarget, StudentAnswer } from "../data/types";

/* ───────── normalisation helpers ───────── */
export function latinDigits(s: string): string {
  return s
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/٫/g, ".")
    .replace(/،/g, ",");
}

function normLaw(s: string): string {
  return latinDigits(s)
    .toLowerCase()
    .replace(/[₁₂₃₄]/g, (c) => String("₁₂₃₄".indexOf(c) + 1))
    .replace(/[′’ʹ`]/g, "'")
    .replace(/[−–—]/g, "-")
    .replace(/÷/g, "/")
    .replace(/[×·*⋅∙]/g, "")
    .replace(/avg|_|δ|∆|\s|[()[\]]/g, "")
    .replace(/(?<=[a-z0-9'])\.(?=[a-z])/g, "");
}

function matchLaw(text: string, accepted: string[]): boolean {
  const t = normLaw(text);
  if (!t) return false;
  return accepted.some((a) => t === a || t.startsWith(a + "="));
}

function numbersIn(s: string): number[] {
  return (latinDigits(s).match(/\d+(?:\.\d+)?/g) || []).map(Number);
}

function matchSub(text: string, sets: number[][]): boolean {
  const t = latinDigits(text);
  if (!/[+\-−×÷/*=]/.test(t)) return false;
  const nums = numbersIn(t);
  return sets.some((set) => set.every((n) => nums.some((x) => Math.abs(x - n) < 1e-9)));
}

/** tiny safe arithmetic evaluator: + - * / ( ) and decimals */
function evalExpr(src: string): number {
  const s = src.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/\s+/g, "");
  if (!/^[0-9+\-*/().]+$/.test(s)) return NaN;
  let i = 0;
  const peek = () => s[i];
  const num = (): number => {
    if (peek() === "(") { i++; const v = add(); if (peek() === ")") i++; else return NaN; return v; }
    if (peek() === "-") { i++; return -num(); }
    const m = /^\d*\.?\d+/.exec(s.slice(i));
    if (!m) return NaN;
    i += m[0].length;
    return parseFloat(m[0]);
  };
  const mul = (): number => { let v = num(); while (peek() === "*" || peek() === "/") { const o = s[i++]; const r = num(); v = o === "*" ? v * r : v / r; } return v; };
  const add = (): number => { let v = mul(); while (peek() === "+" || peek() === "-") { const o = s[i++]; const r = mul(); v = o === "+" ? v + r : v - r; } return v; };
  const v = add();
  return i === s.length ? v : NaN;
}

function canonUnits(s: string): string {
  return latinDigits(s)
    .toLowerCase()
    .replace(/km\s*[.·⋅]?\s*h\s*(\^?\(?-1\)?|⁻¹)/g, "km/h")
    .replace(/m\s*[.·⋅]?\s*s\s*(\^?\(?-1\)?|⁻¹)/g, "m/s")
    .replace(/n\s*[.·⋅]?\s*kg\s*(\^?\(?-1\)?|⁻¹)/g, "n/kg");
}

function parseResult(text: string): { value: number; unit: string } | null {
  const t = canonUnits(text).replace(/[.،,\s]+$/g, "");
  const segs = t.split("=");
  const seg = (segs[segs.length - 1] || "").trim();
  const m = /^([0-9+\-*/×÷−().\s]+?)\s*([a-z/]*)$/.exec(seg);
  if (!m) return null;
  const value = evalExpr(m[1]);
  if (Number.isNaN(value)) return null;
  return { value, unit: m[2] };
}

/* ───────── grading ───────── */
export type Status = "full" | "partial" | "zero" | "blank";
export interface Part { label: string; got: number; max: number; note?: string }
export interface Graded { score: number; max: number; status: Status; parts?: Part[] }

const r2 = (x: number) => Math.round(x * 100) / 100;
export const fmt = (x: number) => String(r2(x));

const ROW_LABELS = ["القانون", "التعويض", "الحساب", "النتيجة"];

function gradeCalc(key: CalcKey, rows: string[]): { parts: Part[]; any: boolean } {
  const [law = "", sub = "", calcRow = "", res = ""] = rows;
  const any = rows.some((r) => r.trim());
  const subText = sub.trim() ? sub : calcRow;
  const resText = res.trim() ? res : calcRow;
  const parts: Part[] = [];
  const lawOk = matchLaw(law, key.law);
  parts.push({ label: "القانون", got: lawOk ? key.lawM : 0, max: key.lawM, note: lawOk ? "قانون صحيح" : law.trim() ? "القانون غير صحيح أو غير مكافئ" : "لم يُكتب القانون" });
  const subOk = matchSub(subText, key.sub);
  parts.push({ label: "التعويض", got: subOk ? key.subM : 0, max: key.subM, note: subOk ? "تعويض صحيح بالقيم والوحدات المناسبة" : subText.trim() ? "التعويض غير صحيح أو ناقص" : "لم يُكتب التعويض" });
  const parsed = parseResult(resText);
  let got = 0; let note = resText.trim() ? "النتيجة غير صحيحة" : "لم تُكتب النتيجة";
  if (parsed) {
    let best = 0;
    for (const tg of key.res as NumTarget[]) {
      const tol = tg.tol ?? 1e-6 + 0.0005 * Math.abs(tg.value);
      if (Math.abs(parsed.value - tg.value) <= tol) {
        const unitOk = tg.unit.includes(parsed.unit);
        const g = key.resM * (unitOk ? 1 : 0.75);
        if (g > best) { best = g; note = unitOk ? "قيمة ووحدة صحيحتان" : "القيمة صحيحة لكن الوحدة ناقصة أو غير صحيحة"; }
      }
    }
    got = best;
  }
  parts.push({ label: "النتيجة (القيمة والوحدة)", got, max: key.resM, note });
  return { parts, any };
}

export function gradeBranch(b: Branch, key: AnswerKey, ans: StudentAnswer | undefined): Graded {
  const max = key.marks;
  const blank: Graded = { score: 0, max, status: "blank" };
  if (!ans) return blank;
  const finish = (score: number, parts?: Part[]): Graded => {
    score = r2(score);
    return { score, max, parts, status: score >= max - 1e-9 ? "full" : score > 0 ? "partial" : "zero" };
  };
  switch (key.type) {
    case "mcq": {
      if (ans.k !== "mcq" || ans.v === undefined || ans.v === null) return blank;
      return finish(key.correct.includes(ans.v) ? max : 0);
    }
    case "tf": {
      if (ans.k !== "tf" || ans.v === undefined || ans.v === null) return blank;
      return finish(ans.v === key.correct ? max : 0);
    }
    case "blanks":
    case "select": {
      if ((ans.k !== "blanks" && ans.k !== "select") || ans.v.every((x) => x === null || x === undefined)) return blank;
      const per = max / key.correct.length;
      let s = 0;
      key.correct.forEach((acc, i) => { const v = ans.v[i]; if (v !== null && v !== undefined && acc.includes(v)) s += per; });
      return finish(s);
    }
    case "calc": {
      if (ans.k !== "calc") return blank;
      const { parts, any } = gradeCalc(key.calc, ans.rows);
      if (!any) return blank;
      return finish(parts.reduce((s, p) => s + p.got, 0), parts);
    }
    case "draw": {
      if (ans.k !== "draw") return blank;
      const { parts, any } = gradeCalc(key.calc, ans.rows);
      if (!any && !ans.dir && !ans.len) return blank;
      const dirOk = ans.dir === key.dirCorrect;
      parts.push({ label: "جهة السهم", got: dirOk ? key.dirM : 0, max: key.dirM, note: ans.dir ? (dirOk ? "جهة صحيحة" : "جهة غير صحيحة") : "لم تُحدَّد الجهة" });
      const lenOk = ans.len === key.lenCorrect;
      parts.push({ label: "طول السهم", got: lenOk ? key.lenM : 0, max: key.lenM, note: ans.len ? (lenOk ? "طول صحيح بمقياس الرسم" : "الطول غير مطابق لمقياس الرسم") : "لم يُحدَّد الطول" });
      void b;
      return finish(parts.reduce((s, p) => s + p.got, 0), parts);
    }
  }
}

export type Progress = "none" | "part" | "done";
export function progressOf(b: Branch, ans: StudentAnswer | undefined): Progress {
  if (!ans) return "none";
  switch (b.type) {
    case "mcq": return ans.k === "mcq" && ans.v !== undefined && ans.v !== null ? "done" : "none";
    case "tf": return ans.k === "tf" && ans.v !== undefined && ans.v !== null ? "done" : "none";
    case "blanks":
    case "select": {
      if (ans.k !== "blanks" && ans.k !== "select") return "none";
      const n = ans.v.filter((x) => x !== null && x !== undefined).length;
      return n === 0 ? "none" : n === (b.type === "blanks" ? b.blanks.length : b.items.length) ? "done" : "part";
    }
    case "calc": {
      if (ans.k !== "calc") return "none";
      const filled = ans.rows.filter((r) => r.trim()).length;
      return filled === 0 ? "none" : ans.rows[3]?.trim() ? "done" : "part";
    }
    case "draw": {
      if (ans.k !== "draw") return "none";
      const filled = ans.rows.filter((r) => r.trim()).length + (ans.dir ? 1 : 0) + (ans.len > 0 ? 1 : 0);
      return filled === 0 ? "none" : ans.rows[3]?.trim() && ans.dir && ans.len > 0 ? "done" : "part";
    }
  }
}

/* ───────── descriptions (for results, teacher area, TXT) ───────── */
export interface Line { label: string; value: string; ltr?: boolean }


export function describeStudent(b: Branch, ans: StudentAnswer | undefined): Line[] {
  const none = [{ label: "", value: "لم تتم الإجابة" }];
  if (!ans) return none;
  switch (b.type) {
    case "mcq": return ans.k === "mcq" && ans.v != null ? [{ label: "", value: b.options[ans.v] }] : none;
    case "tf": return ans.k === "tf" && ans.v != null ? [{ label: "", value: ans.v ? "صح" : "خطأ" }] : none;
    case "blanks": {
      if (ans.k !== "blanks" || ans.v.every((x) => x == null)) return none;
      let s = "";
      b.segments.forEach((seg, i) => { s += seg; if (i < b.blanks.length) { const v = ans.v[i]; s += v == null ? "(……)" : `**${b.blanks[i][v]}**`; } });
      return [{ label: "", value: s }];
    }
    case "select": {
      if (ans.k !== "select" || ans.v.every((x) => x == null)) return none;
      return b.items.map((it, i) => { const opts = it.options ?? b.options!; const v = ans.v[i]; return { label: it.label, value: v == null ? "(لم تتم الإجابة)" : opts[v] }; });
    }
    case "calc":
    case "draw": {
      if (ans.k !== "calc" && ans.k !== "draw") return none;
      const ls: Line[] = [];
      ans.rows.forEach((r, i) => { if (r.trim()) ls.push({ label: ROW_LABELS[i], value: r, ltr: true }); });
      if (ans.k === "draw") {
        const d = (b as Extract<Branch, { type: "draw" }>).draw;
        ls.push({ label: "الرسم", value: ans.dir ? `سهم بطول ${ans.len} cm ${ans.dir === "pos" ? d.posLabel : d.negLabel}` : "لم يُرسم السهم" });
      }
      return ls.length ? ls : none;
    }
  }
}

export function describeCorrect(b: Branch, key: AnswerKey): Line[] {
  switch (key.type) {
    case "mcq": return [{ label: "", value: (b as Extract<Branch, { type: "mcq" }>).options[key.correct[0]] }];
    case "tf": return [{ label: "", value: key.correct ? "صح" : "خطأ" }];
    case "blanks": {
      const bb = b as Extract<Branch, { type: "blanks" }>;
      let s = "";
      bb.segments.forEach((seg, i) => { s += seg; if (i < bb.blanks.length) s += `**${key.correct[i].map((c) => bb.blanks[i][c]).join(" / ")}**`; });
      return [{ label: "", value: s }];
    }
    case "select": {
      const bb = b as Extract<Branch, { type: "select" }>;
      return bb.items.map((it, i) => { const opts = it.options ?? bb.options!; return { label: it.label, value: key.correct[i].map((c) => opts[c]).join(" / ") }; });
    }
    case "calc":
    case "draw":
      return key.calc.steps.map((s) => ({ label: "", value: s }));
  }
}

export function rubric(key: AnswerKey): string[] {
  switch (key.type) {
    case "mcq":
    case "tf": return [`${fmt(key.marks)} علامة للإجابة الصحيحة، ولا علامة جزئية.`];
    case "blanks": return [`${fmt(key.marks / key.correct.length)} علامة لكل فراغ صحيح (${key.correct.length} فراغات).`];
    case "select": return [`${fmt(key.marks / key.correct.length)} علامة لكل بند صحيح (${key.correct.length} بنود).`];
    case "calc": return calcRubric(key.calc);
    case "draw": return [...calcRubric(key.calc), `جهة السهم: ${fmt(key.dirM)}`, `طول السهم بمقياس الرسم: ${fmt(key.lenM)}`];
  }
}
function calcRubric(c: CalcKey): string[] {
  return [
    `القانون: ${fmt(c.lawM)} (يُقبل أي شكل مكافئ للقانون)`,
    `التعويض: ${fmt(c.subM)} (القيم الصحيحة بوحدات متوافقة)`,
    `النتيجة: ${fmt(c.resM)} (${fmt(c.resM * 0.75)} للقيمة الصحيحة و ${fmt(c.resM * 0.25)} للوحدة)`,
    "لا تُخصم علامتا القانون والتعويض إذا كانت النتيجة النهائية خاطئة.",
  ];
}

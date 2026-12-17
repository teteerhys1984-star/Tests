// أدوات مطابقة الإجابات: فراغات البراهين، الأسماء الهندسية، الكلمات المفتاحية، والتصحيح الرياضي.
import { equivEq, equivExpr, evalSide, feq, hasValue, parseFr, splitRel, squash } from "./mathEval";
import type { Fr } from "./mathEval";

export interface MathAns {
  steps: string[];
  final: string | null;
}

export function normAr(s: string): string {
  return s
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[.,،؛:!؟?"'()\[\]-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function normGeo(s: string): string {
  return s
    .toUpperCase()
    .replace(/[’‘`′]/g, "'")
    .replace(/زاويه|زاوية|القطعه|القطعة|المستقيم|الضلع|النقطه|النقطة/g, "")
    .replace(/[\[\](){}∠^\u0302\u0305¯°\s.]/g, "");
}

export type Ok = (s: string) => boolean;

/** عدد (أو عبارة عددية) قيمتها تساوي v؛ يُتجاهل المتغير في طرف الإجابة مثل x=8 */
export const num = (...vs: (number | string)[]): Ok => (s0) => {
  const s = s0.replace(/(\d)[\s\u00a0٬,](?=\d{3}(\D|$))/g, "$1");
  const vals = splitRel(s).sides.map((x) => evalSide(x)).filter((x): x is Fr => !!x);
  if (!vals.length) return false;
  return vs.some((v) => feq(vals[vals.length - 1], parseFr(v)));
};
/** اسم هندسي: يقبل أي اسم من الأسماء المعطاة بعد التطبيع */
export const geo = (...names: string[]): Ok => (s) => {
  const n = normGeo(s);
  return names.some((x) => normGeo(x) === n);
};
export const seg = (a: string): string[] => [a, a.split("").reverse().join("")];
export const segOk = (a: string): Ok => geo(...seg(a));
export const angOk = (a: string): Ok => geo(...seg(a));
/** كلمات مفتاحية: يجب أن تظهر كلمة واحدة على الأقل من كل مجموعة */
export const kw = (...groups: string[][]): Ok => (s) => {
  const n = normAr(s);
  return groups.every((g) => g.some((w) => n.includes(normAr(w))));
};
export const sel = (id: string): Ok => (s) => s === id;
export const any = (...f: Ok[]): Ok => (s) => f.some((x) => x(s));
export const re = (r: RegExp): Ok => (s) => r.test(squash(s));

/* ===== عناصر سلم التصحيح ===== */
export type Crit<T> = { label: string; marks: number; test: (a: T) => boolean; hint?: string };

const lines = (a: MathAns): string[] => [...a.steps, ...(a.final ? [a.final] : [])].filter((x) => x && x.trim());

export const V = (...vs: (number | string)[]) => (a: MathAns) => lines(a).some((l) => vs.some((v) => hasValue(l, v)));
export const F = (...vs: (number | string)[]) => (a: MathAns) => {
  const cand = a.final && a.final.trim() ? a.final : lines(a).slice(-1)[0];
  if (!cand) return false;
  const sides = splitRel(cand).sides.map((x) => evalSide(x)).filter((x): x is Fr => !!x);
  return sides.length > 0 && vs.some((v) => feq(sides[sides.length - 1], parseFr(v)));
};
export const E = (...es: string[]) => (a: MathAns) =>
  lines(a).some((l) => splitRel(l).sides.some((sd) => /[A-Za-z]/.test(sd) && es.some((e) => equivExpr(sd, e))));
export const FE = (...es: string[]) => (a: MathAns) => {
  const l = a.final && a.final.trim() ? a.final : lines(a).slice(-1)[0];
  if (!l) return false;
  const sides = splitRel(l).sides;
  return es.some((e) => equivExpr(sides[sides.length - 1], e));
};
export const EQ = (...es: string[]) => (a: MathAns) => lines(a).some((l) => es.some((e) => equivEq(l, e)));
export const RE = (r: RegExp) => (a: MathAns) => lines(a).some((l) => r.test(squash(l)));
export const OR = (...f: ((a: MathAns) => boolean)[]) => (a: MathAns) => f.some((x) => x(a));
export const AND = (...f: ((a: MathAns) => boolean)[]) => (a: MathAns) => f.every((x) => x(a));

/** يوجد سطر فيه طرف يحوي النص sub ويساوي قيمته v (تحقق بالتعويض) */
export const SUB = (sb: string, v: number | string) => (a: MathAns) =>
  lines(a).some((l) =>
    splitRel(l).sides.some((sd) => {
      if (!squash(sd).includes(sb)) return false;
      const x = evalSide(sd);
      return !!x && feq(x, parseFr(v));
    }),
  );
/** كلمات مفتاحية في نص الخطوات (ملاحظة تفسيرية) */
export const KWM = (...groups: string[][]) => (a: MathAns) => kw(...groups)(lines(a).join(" "));

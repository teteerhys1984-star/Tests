import { describe, expect, it } from "vitest";
import { allParts, SEP } from "@/lib/exam";
import { keyById, keys, type Key } from "@/lib/keys";
import { clean, evaluate, gradeAll, gradePart, nz } from "@/lib/grade";

/** إجابة طالب صحيحة نموذجية مستخرجة آلياً من مواصفة المفتاح نفسه. */
function specimen(k: Key): string {
  const sp = k.spec;
  if (sp.t === "c") return String(sp.i);
  if (sp.t === "e") return sp.e;
  if (sp.t === "p") return k.sol.join(SEP) + SEP + SEP;
  // n
  if (sp.form === "std") {
    const v = sp.v;
    const exp = Math.floor(Math.log10(Math.abs(v)));
    const mant = Math.round((v / 10 ** exp) * 1e10) / 1e10;
    return `${mant}*10^${exp}`;
  }
  if (sp.form === "sqrt") return "5√2";
  if (sp.form === "reduced" && !Number.isInteger(sp.v)) {
    for (let d = 1; d <= 1000; d++) {
      const num = Math.round(sp.v * d);
      if (Math.abs(num / d - sp.v) < 1e-9) return d === 1 ? String(num) : `${num}/${d}`;
    }
  }
  return String(sp.v);
}

const FULL: Record<string, string> = Object.fromEntries(keys.map((k) => [k.id, specimen(k)]));

describe("التدقيق الرياضي والتصحيح (قيم نموذجية كاملة)", () => {
  it("الإجابات النموذجية لكل فرع تعطي علامته كاملة، والمجموع 100/100", () => {
    for (const { p } of allParts) {
      expect(gradePart(keyById[p.id], FULL[p.id]), p.id).toBe(p.marks);
    }
    const g = gradeAll(FULL);
    expect(g.total).toBe(100);
    expect(g.geo).toBe(50);
    expect(g.alg).toBe(50);
  });

  it("إجابات فارغة تعطي 0/100، وقيم خاطئة مرفوضة", () => {
    expect(gradeAll({}).total).toBe(0);
    expect(gradePart(keyById.g1a, "")).toBe(0);
    expect(gradePart(keyById.g1a, "5")).toBe(0);
    expect(gradePart(keyById.g1a, "7")).toBe(0);
    expect(gradePart(keyById.g2a, "0")).toBe(0); // الصحيح (AB)? لا: الاختيار 1 هو (BC)
    expect(gradePart(keyById.a2a, "4/9")).toBe(0);
    expect(gradePart(keyById.a7a, "25")).toBe(0);
    expect(gradePart(keyById.a8d, "23/11")).toBe(0);
  });

  it("قيم هندسية محورية صحيحة", () => {
    expect(gradePart(keyById.g1a, "6")).toBe(1);
    expect(gradePart(keyById.g1b, "6cm")).toBe(1);
    expect(gradePart(keyById.g2b, "6")).toBe(1);
    expect(gradePart(keyById.g2c, "15")).toBe(1);
    expect(gradePart(keyById.g2d, "2")).toBe(1);
    expect(gradePart(keyById.g2e, "3")).toBe(1);
    expect(gradePart(keyById.g3b, "6")).toBe(1);
    expect(gradePart(keyById.g3c, "8")).toBe(1);
    expect(gradePart(keyById.g3d, "18")).toBe(1);
    expect(gradePart(keyById.g4a, "6")).toBe(1);
    expect(gradePart(keyById.g4c, "4")).toBe(1);
    expect(gradePart(keyById.g5d, "6")).toBe(1);
    expect(gradePart(keyById.g6a, "4")).toBe(1);
    expect(gradePart(keyById.g7c, "3")).toBe(1);
    expect(gradePart(keyById.g8a, "110")).toBe(1);
    expect(gradePart(keyById.g8c, "14")).toBe(1);
    expect(gradePart(keyById.g9b, "2.5")).toBe(1);
    expect(gradePart(keyById.g9d, "6.5")).toBe(1);
  });

  it("قيم جبرية محورية صحيحة ومكافئة رياضياً", () => {
    expect(gradePart(keyById.a1a, "4x-1")).toBe(1);
    expect(gradePart(keyById.a1a, "-1+4x")).toBe(1);
    expect(gradePart(keyById.a1b, "7")).toBe(1);
    expect(gradePart(keyById.a2a, "9/4")).toBe(1);
    expect(gradePart(keyById.a2a, "18/8")).toBe(0); // قيمة صحيحة لكن غير مختزلة: الصيغة مطلوبة صراحة في السؤال (معيار المصدر)
    expect(gradePart(keyById.a2b, "9")).toBe(1);
    expect(gradePart(keyById.a2c, "4")).toBe(1);
    expect(gradePart(keyById.a2e, "9")).toBe(1);
    expect(gradePart(keyById.a3d, "2400")).toBe(1);
    expect(gradePart(keyById.a3e, "800")).toBe(1);
    expect(gradePart(keyById.a4a, "0.0032")).toBe(1);
    expect(gradePart(keyById.a4b, "5.2*10^7")).toBe(1);
    expect(gradePart(keyById.a4c, "5*10^2")).toBe(2);
    expect(gradePart(keyById.a5b, "-3x-2y")).toBe(1);
    expect(gradePart(keyById.a5d, "10-6x")).toBe(2);
    expect(gradePart(keyById.a6a, "11/12")).toBe(1);
    expect(gradePart(keyById.a6b, "23/36")).toBe(1);
    expect(gradePart(keyById.a6c, "4/3")).toBe(1);
    expect(gradePart(keyById.a6e, "-6")).toBe(1);
    expect(gradePart(keyById.a7a, "5√2")).toBe(1);
    expect(gradePart(keyById.a7b, "5√2")).toBe(1);
    expect(gradePart(keyById.a7d, "7/4")).toBe(1);
    expect(gradePart(keyById.a7e, "6")).toBe(1);
    expect(gradePart(keyById.a8a, "-3/7")).toBe(1);
    expect(gradePart(keyById.a8b, "6")).toBe(1);
    expect(gradePart(keyById.a8c, "1/9")).toBe(1);
    expect(gradePart(keyById.a8d, "34/11")).toBe(2);
    expect(gradePart(keyById.a9a, "6x+4")).toBe(1);
    expect(gradePart(keyById.a9b, "22")).toBe(1);
    expect(gradePart(keyById.a9c, "x+5")).toBe(1);
    expect(gradePart(keyById.a9d, "6x-3")).toBe(2);
    expect(gradePart(keyById.a10a, "10^2")).toBe(1);
    expect(gradePart(keyById.a10a, "100")).toBe(1);
    expect(gradePart(keyById.a10b, "4.5*10^(-4)")).toBe(1);
    expect(gradePart(keyById.a10c, "6*10^3")).toBe(1);
    expect(gradePart(keyById.a10d, "1.8*10^4")).toBe(2);
  });

  it("الصيغة المطلوبة غير المختزلة/غير المعيارية تنقص علامة واحدة فقط عند سؤالين", () => {
    // الفرع من علامة واحدة: الصيغة الخاطئة تُلغي العلامة وفق معيار المصدر
    // std غير معيارية في فرع من علامتين
    expect(gradePart(keyById.a4c, "500")).toBe(1);
    expect(gradePart(keyById.a10d, "18000")).toBe(1);
  });

  it("أداة التقييم: أولويات العمليات والأسس السالبة والجذور", () => {
    expect(evaluate("2+3*4", {})).toBe(14);
    expect(evaluate("(2+3)*4", {})).toBe(20);
    expect(evaluate("2^-3", {})).toBeCloseTo(0.125);
    expect(evaluate("√36", {})).toBe(6);
    expect(evaluate("3/2-4/9*3/8", {})).toBeCloseTo(4 / 3);
    expect(clean("٦cm", true)).toBe("6");
    expect(nz("مُتَوَازِي")).toBe("متوازي");
  });

  it("البراهين: نص الحل النموذجي يحقق كل المعايير، والنص الفارغ/العشوائي لا يحقق شيئاً", () => {
    for (const k of keys.filter((x) => x.spec.t === "p")) {
      expect(gradePart(k, specimen(k)), k.id).toBe(k.marks);
      expect(gradePart(k, "لا أعرف"), k.id).toBe(0);
    }
  });
});

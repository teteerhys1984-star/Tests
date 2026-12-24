import { describe, expect, it } from "vitest";
import katex from "katex";
import { bank, keyBank, publicBank } from "@/server/bank";
import { EXAM_ADDED_AT, EXAM_ID, EXAM_TITLE, STORAGE_KEYS, TEACHER_PASSWORD } from "@/config";
import { titles } from "@/lib/types";

const collect = (s: string, out: string[]) => {
  const parts = s.split("@");
  for (let i = 1; i < parts.length; i += 2) out.push(parts[i]);
};

describe("سلامة المحتوى وعرض الرياضيات", () => {
  it("كل تعبير LaTeX في المصدر يُرسم بـ KaTeX دون خطأ", () => {
    const tex: string[] = [];
    for (const q of bank) {
      if (q.intro) collect(q.intro, tex);
      for (const b of q.br) {
        collect(b.l, tex);
        collect(b.show, tex);
        collect(b.sol, tex);
        collect(b.crit, tex);
        if (b.o) b.o.forEach((o) => collect(o, tex));
        if (b.p) b.p.forEach((p) => collect(p, tex));
        if (b.cr) b.cr.forEach((c) => collect(c.t, tex));
      }
    }
    expect(tex.length).toBeGreaterThan(150);
    for (const t of tex) {
      expect(() => katex.renderToString(t, { strict: "ignore", throwOnError: true }), t).not.toThrow();
    }
  });

  it("لا تلميحات تكشف الحل قبل إجابة الطالب", () => {
    const source = [
      ...bank.map((q) => q.intro ?? ""),
      ...bank.flatMap((q) => q.br.map((b) => b.l)),
    ].join("\n");
    expect(source).not.toMatch(/تلميح|Hint|أظهر الحل|عرض الحل|إجابة نموذجية/);
    // الحلول والمعايير موجودة في مفاتيح التصحيح فقط وتظهر بعد التسليم
    expect(keyBank(false).every((k) => k.keys.every((x) => x.sol.length > 0 && x.crit.length > 0))).toBe(true);
  });

  it("كل رسمة مرجعية معرّفة ومعرّفات الاختبار معزولة", () => {
    const ids = new Set(["f11", "rect", "rhombus", "f14", "f16", "f27", "f29", "bow", "mid", "grid"]);
    for (const q of publicBank()) if (q.fig) expect(ids.has(q.fig)).toBe(true);
    expect(EXAM_ID).toBe("grade-8-math-mixkh-model-a-fri2512");
    expect(EXAM_TITLE).toBe("Grade 8 Math-Mixkh-Model-A-FRI2512");
    expect(EXAM_ADDED_AT).toBe("24-12-2026");
    expect(TEACHER_PASSWORD).toBe("somer173");
    expect(Object.values(STORAGE_KEYS).every((k) => k.startsWith(EXAM_ID + ":"))).toBe(true);
    expect(titles).toEqual(["الهندسة", "الجبر"]);
  });
});

import katex from "katex";
import { describe, expect, it } from "vitest";
import { toTex } from "../components/Math";
import { LESSONS, groups, items } from "../data/content";
import { KEYS } from "../data/keys";

/** رسم صارم: أي خطأ في الصيغة يفشل الاختبار */
const strict = (s: string) =>
  katex.renderToString(toTex(s), { strict: "ignore", throwOnError: true, maxSize: 8 });

/** الأجزاء الرياضية فقط (بين ~...~) */
const mathParts = (s: string) => s.split("~").filter((_, i) => i % 2 === 1);

const strings = [
  ...groups.filter(Boolean),
  ...items.map((q) => q.prompt),
  ...items.flatMap((q) => q.fields),
  ...items.flatMap((q) => q.choices ?? []),
  ...KEYS.map((k) => k.solution),
  ...KEYS.map((k) => k.answer),
  ...KEYS.flatMap((k) => k.correct),
  ...LESSONS.map((l) => l.title),
];

const mathStrings = strings.flatMap((s) => mathParts(s));

describe("عرض المعادلات والرموز (LTR)", () => {
  it("كل تعبير رياضي في المصدر يُرسم بـ KaTeX دون خطأ", () => {
    expect(mathStrings.length).toBeGreaterThan(50);
    for (const s of mathStrings) {
      expect(() => strict(s)).not.toThrow();
      expect(strict(s).length).toBeGreaterThan(0);
    }
  });

  it("لا تبقى علامات ~ في مخرجات KaTeX", () => {
    for (const part of mathStrings) expect(strict(part)).not.toContain("~");
  });

  it("الرموز الأساسية تظهر بشكل صحيح", () => {
    expect(toTex("-2/3")).toBe("-\\dfrac{2}{3}");
    expect(toTex("√50")).toContain("\\sqrt{50}");
    expect(toTex("10^(-2)")).toContain("^{-2}");
    expect(toTex("(IJ)∥(BC)")).toContain("\\parallel");
    expect(toTex("∠AMB")).toContain("\\widehat{AMB}");
    expect(toTex("10 cm")).toContain("\\mathrm{cm}");
    expect(toTex("x + 5 = 12")).toBe("x + 5 = 12");
    expect(toTex("{10^5×10^(-2)}/{10^4}")).toContain("\\dfrac{10^{5}\\times 10^{-2}}{10^{4}}");
  });

  it("الكسور والأقواس لا تُعكس ولا تُحذف", () => {
    expect(toTex("-4/9÷2/3")).toBe("-\\dfrac{4}{9}\\div \\dfrac{2}{3}");
  });
});

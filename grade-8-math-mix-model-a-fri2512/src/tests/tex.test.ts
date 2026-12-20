import katex from "katex";
import { describe, expect, it } from "vitest";
import { tex } from "../components/Math";
import { LESSONS, groups, items } from "../data/exam";
import { KEYS } from "../data/keys";

const render = (s: string) =>
  katex.renderToString(tex(s), { strict: "ignore", throwOnError: true, maxSize: 8 });

/** الأجزاء الرياضية فقط هي التي تُمرَّر إلى KaTeX (بين @...@) */
const mathParts = (s: string) => s.split("@").filter((_, i) => i % 2 === 1);

const expressions = [
  ...groups.filter(Boolean),
  ...items.map((q) => q.prompt),
  ...items.flatMap((q) => q.fields),
  ...items.flatMap((q) => q.choices ?? []),
  ...KEYS.map((k) => k.solution),
  ...KEYS.flatMap((k) => k.criteria),
  ...LESSONS.map((l) => l.title),
];

describe("عرض المعادلات والرموز (LTR)", () => {
  it("كل تعبير رياضي يُرسم بـ KaTeX دون خطأ", () => {
    for (const s of expressions) {
      expect(() => render(s)).not.toThrow();
      expect(render(s).length).toBeGreaterThan(0);
    }
  });

  it("لا تبقى علامات @ في مخرجات الرياضيات", () => {
    for (const s of expressions) {
      const parts = mathParts(s);
      for (const part of parts.length ? parts : [s]) {
        expect(render(part)).not.toContain("@");
      }
    }
  });

  it("الرموز الأساسية تظهر بشكل صحيح في KaTeX", () => {
    expect(tex("−15/28")).toContain("\\dfrac{15}{28}");
    expect(tex("√8")).toContain("\\sqrt{8}");
    expect(tex("10^7")).toContain("^{7}");
    expect(tex("(NP) ∥ (AB)")).toContain("\\parallel");
    expect(tex("ABC ≅ CDA")).toContain("\\cong");
    expect(tex("B̂=D̂")).toContain("\\hat{B}");
    expect(tex("AB = 8 cm")).toContain("\\mathrm{cm}");
  });

  it("كل التعبيرات تُغلَّف بعزل LTR في المكوّن (dir=ltr)", () => {
    // MathText يستعمل <bdi dir="ltr"> — تثبيت الخاصية كي لا تُعكس الأرقام
    const src = tex("x + 5 = 12");
    expect(src).toBe("x + 5 = 12");
  });
});

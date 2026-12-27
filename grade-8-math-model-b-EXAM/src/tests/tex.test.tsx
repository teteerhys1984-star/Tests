import katex from "katex";
import { describe, expect, it } from "vitest";
import { MathText, tex } from "../components/Math";
import { LESSONS, groups, items } from "../data/exam";
import { KEYS } from "../data/keys";
import { ENRICH } from "../data/enrich";
import { renderToStaticMarkup } from "react-dom/server";

const render = (s: string) => katex.renderToString(tex(s), { strict: "ignore", throwOnError: true, maxSize: 8 });
const mathParts = (s: string) => s.split("@").filter((_, i) => i % 2 === 1);

describe("عرض المعادلات والرموز (LTR)", () => {
  it("كل تعبير رياضي في المحتوى يُرسم بـ KaTeX دون خطأ", () => {
    const expressions = [
      ...groups,
      ...items.flatMap((q) => [q.prompt, ...q.fields, ...(q.choices ?? [])]),
      ...KEYS.flatMap((k) => [k.solution, ...k.criteria]),
      ...LESSONS.map((l) => l.title),
      ...ENRICH.flatMap((e) => [e.idea, e.common, e.beyond, e.tip]),
    ];
    for (const s of expressions) {
      for (const part of mathParts(s)) expect(() => render(part)).not.toThrow();
    }
  });

  it("الرموز الأساسية والكلمات المركبة تتحول بشكل صحيح", () => {
    expect(tex("−15/28")).toContain("\\dfrac");
    expect(tex("AM/AB")).toContain("\\dfrac{AM}{AB}");
    expect(tex("√8")).toContain("\\sqrt{8}");
    expect(tex("10^7")).toContain("^{7}");
    expect(tex("(NP) ∥ (AB)")).toContain("\\parallel");
    expect(tex("ABC ≅ CDA")).toContain("\\cong");
    expect(tex("B̂=D̂")).toContain("\\hat{B}");
    expect(tex("AB = 8 cm")).toContain("\\mathrm{cm}");
    expect(tex("\\frac{1}{18}")).toContain("\\frac{1}{18}");
  });

  it("المكوّن يعزل الرياضيات باتجاه LTR", () => {
    const html = renderToStaticMarkup(<MathText s="x + 5 = 12" />);
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("katex");
  });
});

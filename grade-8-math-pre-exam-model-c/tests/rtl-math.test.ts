import { describe, expect, it } from "vitest";
import { groups, items, sections } from "../src/exam";
import { keys } from "../src/calc";
import { MathText, Text, toTex } from "../src/math";

/** أي تعبير رياضي (رقم/متغير مع عملية) يجب أن يكون داخل علامتَي $ … $ ليُعرض LTR معزولاً. */
const MATH_TOKEN = /[A-Za-z0-9)\]]\s*[=×÷^/<>≤≥]|[=×÷^/<>≤≥]\s*[A-Za-z0-9([]|\\[a-z]+|∠|∥|⊥|≅/;
function outsideMath(s: string): string[] {
  return s
    .split("$")
    .filter((_, j) => j % 2 === 0)
    .filter((seg) => MATH_TOKEN.test(seg));
}

describe("عرض الرياضيات داخل RTL", () => {
  const texts: Array<[string, string]> = [];
  items.forEach((q, i) => {
    texts.push([`item ${i} q`, q.t]);
    q.fields.forEach((f, j) => texts.push([`field ${i}.${j}`, f]));
    (q.choices ?? []).forEach((c, j) => texts.push([`choice ${i}.${j}`, c]));
  });
  groups.forEach((g, j) => (g.intro ?? []).forEach((s, k) => texts.push([`group ${j} intro ${k}`, s])));
  sections.forEach((s, j) => texts.push([`section ${j}`, `${s.heading} ${s.note}`]));

  it("كل تعبير رياضي في نصّ الاختبار محصور بين $ … $", () => {
    const bad = texts.flatMap(([where, s]) => outsideMath(s).map((seg) => `${where}: ${seg.trim()}`));
    expect(bad).toEqual([]);
  });

  it("عدد علامات $ زوجي في كل نص (لا كسر في العزل)", () => {
    for (const [where, s] of texts) {
      expect((s.match(/\$/g) ?? []).length % 2, where).toBe(0);
    }
    keys.forEach((k, i) => {
      expect((k.answer.match(/\$/g) ?? []).length % 2, `key answer ${i}`).toBe(0);
      expect((k.solution.match(/\$/g) ?? []).length % 2, `key solution ${i}`).toBe(0);
    });
  });

  it("MathText يعزل التعبير بـ bdi dir=ltr دون عكس يدوي", () => {
    const el = MathText({ s: "AB = 8\\,\\mathrm{cm}" }) as unknown as { props: { dir: string; className: string } };
    expect(el.props.dir).toBe("ltr");
    expect(el.props.className).toBe("math");
    for (const [where, s] of texts) expect(s, where).not.toMatch(/[\u202a-\u202e\u2066-\u2069]/);
  });

  it("Text يفصل المقاطع الرياضية ويحوّلها إلى MathText", () => {
    const frag = Text({ s: "طول $AB = 5\\,\\mathrm{cm}$ يساوي" }) as unknown as {
      props: { children: Array<{ type?: unknown; props?: { s?: string } }> };
    };
    const math = frag.props.children.find((c) => c?.type === MathText);
    expect(math).toBeDefined();
    expect(math!.props!.s).toBe("AB = 5\\,\\mathrm{cm}");
  });

  it("الكتابة الحرة: الوحدات تُعزل داخل \\mathrm{cm} ولا تُقلب", () => {
    expect(toTex("AB=8cm")).toContain("\\mathrm{cm}");
    expect(toTex("x=5")).toContain("=");
    expect(toTex("A=1/2")).toContain("\\dfrac");
  });
});

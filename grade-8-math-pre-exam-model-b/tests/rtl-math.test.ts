import { describe, expect, it } from "vitest";
import { groupHeads, items, titles } from "../src/exam";
import { MathTex, Text } from "../src/math";

/** أي تعبير رياضي (أرقام/متغيرات مع = أو × أو ÷ أو ^ أو / أو ∠ أو ∥) يجب أن يكون داخل علامات @...@ (LTR معزول). */
const MATH_TOKEN = /[A-Za-z0-9)\]][ ]*[=×÷^\/<>≤≥]|[=×÷^\/<>≤≥][ ]*[A-Za-z0-9(\[]|∠|∥|≅|\\\\/;
function outsideMath(s: string): string[] {
  return s.split("@").filter((_, j) => j % 2 === 0).filter((seg) => MATH_TOKEN.test(seg));
}

describe("عرض الرياضيات داخل RTL", () => {
  const texts: Array<[string, string]> = [];
  items.forEach((q, i) => {
    texts.push([`item ${i} q`, q.q]);
    if (q.ctx) texts.push([`item ${i} ctx`, q.ctx]);
    texts.push([`item ${i} sol`, q.sol]);
    q.fields.forEach((f, j) => texts.push([`field ${i}.${j}`, f]));
    (q.choices ?? []).forEach((c, j) => texts.push([`choice ${i}.${j}`, c]));
    q.crit.forEach((c, j) => texts.push([`crit ${i}.${j}`, c.t]));
  });
  titles.forEach((t, j) => texts.push([`title ${j}`, t]));
  groupHeads.forEach((t, j) => texts.push([`groupHead ${j}`, t]));

  it("لا يوجد تعبير رياضي ظاهر خارج منطقة LTR المعزولة", () => {
    const bad = texts.flatMap(([where, s]) => outsideMath(s).map((seg) => `${where}: ${seg.trim()}`));
    expect(bad).toEqual([]);
  });
  it("لا تُعكس المعادلات يدوياً (لا يوجد عكس نصي للأرقام داخل الحقول)", () => {
    for (const [, s] of texts) expect(s).not.toMatch(/\u202e|\u202d/);
  });
  it("مكوّنات العرض تعزل التعبيرات الرياضية بـ bdi dir=ltr", () => {
    expect(MathTex({ s: "x=5" }).props.dir).toBe("ltr");
    const frag = Text({ s: "الطول @AB=5\\,cm@ يساوي" }) as unknown as {
      props: { children: Array<{ type?: unknown; props?: { s?: string } }> };
    };
    const mathChild = frag.props.children.find((c) => c?.type === MathTex);
    expect(mathChild).toBeDefined();
    expect(MathTex({ s: mathChild!.props!.s! }).props.dir).toBe("ltr");
  });
});

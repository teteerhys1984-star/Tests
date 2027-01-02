import { describe, expect, it } from "vitest";
import { intros, items, titles } from "../src/exam";

/** أي تعبير رياضي (أرقام/متغيرات مع = أو × أو ÷ أو ^ أو / أو ∠ أو ∥) يجب أن يكون داخل علامات @...@ (LTR معزول). */
const MATH_TOKEN = /[A-Za-z0-9)\]][ ]*[=×÷^\/<>≤≥]|[=×÷^\/<>≤≥][ ]*[A-Za-z0-9(\[]|∠|∥|≅|\\/;
function bare(s: string): string[] {
  // الأجزاء الخارجية (غير المحاطة بـ @) هي النص العربي الظاهر مباشرة بلا تنسيق LTR
  return s.split("@").filter((_, j) => j % 2 === 0);
}
function outsideMath(s: string): string[] {
  return bare(s).filter((seg) => MATH_TOKEN.test(seg));
}

describe("عرض الرياضيات داخل RTL", () => {
  const texts: Array<[string, string]> = [];
  items.forEach((q, i) => {
    texts.push([`fork ${q.src} t`, q.t]);
    q.fields.forEach((f, j) => texts.push([`field ${i}.${j}`, f]));
    (q.choices ?? []).forEach((c, j) => texts.push([`choice ${i}.${j}`, c]));
  });
  intros.forEach((s, j) => texts.push([`intro ${j}`, s]));
  titles.forEach((t, j) => texts.push([`title ${j}`, t]));

  it("لا يوجد تعبير رياضي ظاهر خارج منطقة LTR المعزولة", () => {
    const bad = texts.flatMap(([where, s]) =>
      outsideMath(s).map((seg) => `${where}: ${seg.trim()}`),
    );
    expect(bad).toEqual([]);
  });
  it("لا تُعكس المعادلات يدوياً (لا يوجد عكس نصي للأرقام داخل الحقول)", () => {
    for (const [, s] of texts) expect(s).not.toMatch(/\u202e|\u202d/);
  });
});

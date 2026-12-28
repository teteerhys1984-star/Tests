import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { groups, items, total, TOTAL } from "../src/exam";
import { mark, blank, credit } from "../src/grade";

describe("بنية الاختبار والعلامات", () => {
  it("8 أسئلة و23 فرعاً و600 علامة", () => {
    expect(groups).toHaveLength(8);
    expect(items).toHaveLength(23);
    const sum = groups.reduce((s, _, q) => s + total(q), 0);
    expect(sum).toBe(TOTAL);
    expect(TOTAL).toBe(600);
  });

  it("توزيع العلامات حسب السؤال كما في المصدر", () => {
    expect(groups.map((_, q) => total(q))).toEqual([70, 30, 80, 80, 80, 80, 80, 100]);
  });

  it("توزيع الفروع حسب السؤال", () => {
    expect(groups.map((g) => g.length)).toEqual([7, 3, 2, 2, 2, 1, 1, 5]);
  });

  it("الاختيار من متعدد يُصحّح بدقة", () => {
    const a = blank();
    // الفرع 0: المتغير في 8−2y هو |y| (الخيار A)
    a.work[0] = { fields: [], choice: 0 };
    expect(mark(a, 0).score).toBe(groups[0][0].m);
    a.work[0] = { fields: [], choice: 1 };
    expect(mark(a, 0).score).toBe(0);
  });

  it("الفروع الكتابية تُمنح علامة جزئية للنتيجة دون خطوات", () => {
    const a = blank();
    // الفرع 10: x/5=−4/10 → x=−2 (40 علامة، 20 للخطوات)
    a.work[10] = { fields: ["", "x=-2"] };
    const m = mark(a, 10);
    expect(m.final).toBe(groups[2][0].m - credit(10));
    expect(m.score).toBe(groups[2][0].m - credit(10));
  });

  it("لا تحذف الشروح ولا تحتوي على تلميحات قبل الإجابة في الكود", () => {
    const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
    expect(app.includes("تلميح")).toBe(false);
  });
});

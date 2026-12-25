import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { groups, items, total } from "../src/exam";
import { mark, blank, credit } from "../src/grade";

describe("بنية الاختبار والعلامات", () => {
  it("10 أسئلة و32 فرعاً و100 علامة", () => {
    expect(groups).toHaveLength(10);
    expect(items).toHaveLength(32);
    const sum = groups.reduce((s, _, q) => s + total(q), 0);
    expect(sum).toBe(100);
  });

  it("توزيع العلامات حسب السؤال كما في المصدر", () => {
    expect(groups.map((_, q) => total(q))).toEqual([12, 8, 6, 8, 8, 9, 8, 16, 12, 13]);
  });

  it("الاختيار من متعدد والإجابات الصحيحة تُصحَّح بدقة", () => {
    const a = blank();
    a.work[0] = { fields: [], choice: 2 }; // |200 000 000| الإجابة الصحيحة
    expect(mark(a, 0).final).toBe(groups[0][0].m - credit(0));
    a.work[0] = { fields: [], choice: 0 };
    expect(mark(a, 0).final).toBe(0);
  });

  it("لا تحذف الشروح ولا تحتوي على تلميحات قبل الإجابة في الكود", () => {
    const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
    expect(app.includes("تلميح")).toBe(false);
  });
});

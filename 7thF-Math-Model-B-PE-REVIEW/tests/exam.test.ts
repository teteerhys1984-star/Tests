import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { groups, items, total, TOTAL } from "../src/exam";
import { mark, blank } from "../src/grade";

describe("بنية الاختبار والعلامات", () => {
  it("5 أسئلة و22 فرعاً و100 علامة", () => {
    expect(groups).toHaveLength(5);
    expect(items).toHaveLength(22);
    const sum = groups.reduce((s, _, q) => s + total(q), 0);
    expect(sum).toBe(100);
    expect(TOTAL).toBe(100);
  });

  it("توزيع العلامات حسب السؤال كما في المصدر", () => {
    expect(groups.map((_, q) => total(q))).toEqual([18, 16, 28, 20, 18]);
  });

  it("عدد الفروع حسب السؤال", () => {
    expect(groups.map((g) => g.length)).toEqual([6, 3, 7, 4, 2]);
  });

  it("الاختيار من متعدد والإجابات الصحيحة تُصحَّح بدقة", () => {
    const a = blank();
    a.work[0] = { fields: [], choice: 1 }; // |A(−2,1)| → الربع الثاني
    expect(mark(a, 0).final).toBe(3);
    a.work[0] = { fields: [], choice: 0 };
    expect(mark(a, 0).final).toBe(0);
  });

  it("المعادلة |7x=63| تُعطى خطواتها (2) ودرجتها النهائية (2)", () => {
    const a = blank();
    a.work[9] = { fields: ["63/7", "9"] };
    const m = mark(a, 9);
    expect(m.steps).toBe(2);
    expect(m.final).toBe(2);
    expect(m.score).toBe(4);
  });

  it("قانون المساحة الكامل يمنح 6 درجات", () => {
    const a = blank();
    a.work[20] = { fields: ["القاعدة × الارتفاع"] };
    expect(mark(a, 20).score).toBe(6);
  });

  it("ذكر القاعدة فقط يمنح نصف الدرجة (3)", () => {
    const a = blank();
    a.work[20] = { fields: ["القاعدة"] };
    expect(mark(a, 20).score).toBe(3);
  });

  it("مساحة متوازي الأضلاع: قانون (3) + تعويض (3) + ناتج (6)", () => {
    const a = blank();
    a.work[21] = { fields: ["القاعدة × الارتفاع", "5×3", "15"] };
    const m = mark(a, 21);
    expect(m.steps).toBe(6);
    expect(m.final).toBe(6);
    expect(m.score).toBe(12);
  });

  it("تعريف متوازي الأضلاع: 3 عناصر صحيحة تعطي 5 درجات", () => {
    const a = blank();
    a.work[16] = { fields: ["رباعي كل ضلعين متقابلين فيه متوازيان"] };
    expect(mark(a, 16).score).toBe(5);
  });

  it("لا توجد تلميحات في المصدر أو الكود", () => {
    const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
    expect(app.includes("تلميح")).toBe(false);
    const exam = readFileSync(new URL("../src/exam.ts", import.meta.url), "utf8");
    expect(exam.includes("تلميح")).toBe(false);
  });
});

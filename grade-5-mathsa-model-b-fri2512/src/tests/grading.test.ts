import { describe, expect, it } from "vitest";
import { grade, gradeField, id, questions } from "../exam";
import { blank, fullAttempt } from "./fixtures";
import { mark, summarize } from "../lib/report";

function setField(i: number, j: number, value: string) {
  const a = fullAttempt();
  a.w[id(i, j)] = value;
  return a;
}

function stepField(i: number) {
  const f = questions[i].fields.find((field) => field.kind === "step");
  if (!f) throw new Error(`No step field in question ${i + 1}`);
  return f;
}

describe("التصحيح والعلامات الجزئية", () => {
  it("محاولة فارغة صفر ومحاولة كاملة 100", () => {
    expect(summarize(blank()).total).toBe(0);
    expect(summarize(fullAttempt()).total).toBe(100);
  });

  it("الاختيار الصحيح كامل والخاطئ صفر", () => {
    expect(mark(setField(0, 0, "4 780 215"), 0).score).toBe(2);
    expect(mark(setField(0, 0, "4 708 251"), 0).score).toBe(0);
    expect(mark(setField(5, 0, "كل مستطيل هو متوازي أضلاع"), 5).score).toBe(2);
  });

  it("تُقبل الكسور المكافئة والعدد المركب المكافئ", () => {
    expect(gradeField(questions[10].fields[2], "4/5")).toBe(2);
    expect(gradeField(questions[24].fields[0], "7/2")).toBe(1);
    expect(gradeField(questions[24].fields[1], "3 1/2")).toBe(2);
    expect(gradeField(questions[24].fields[1], "3 2/4")).toBe(2);
  });

  it("تُقبل الأرقام بوحدات والعناوين العشرية المطلوبة", () => {
    expect(gradeField(questions[28].fields[0], "6 cm")).toBe(1);
    expect(gradeField(questions[28].fields[1], "5cm")).toBe(2);
    expect(gradeField(questions[19].fields[0], "0.4500")).toBe(1);
  });

  it("الترتيب يقبل الرموز أو القيم ويمنح نصيب المواضع الصحيحة", () => {
    const f = questions[18].fields[0];
    expect(gradeField(f, "D>A>B>C")).toBe(4);
    expect(gradeField(f, "0.54>0.5>0.45>0.405")).toBe(4);
    expect(gradeField(f, "D>A>C>B")).toBe(2);
  });

  it("الاختيار المتعدد يتجاهل الترتيب ويعاقب الخيار الخاطئ", () => {
    const f = questions[25].fields[0];
    expect(gradeField(f, "3,1")).toBe(3);
    expect(gradeField(f, "1")).toBe(1);
    expect(gradeField(f, "1,2,3")).toBe(1);
  });

  it("الخطوات الحسابية الصحيحة مقبولة والخطأ صفر", () => {
    expect(gradeField(stepField(12), "1250×42=52500")).toBe(2);
    expect(gradeField(stepField(12), "1250×42=52501")).toBe(0);
  });

  it("قوائم LCM الناقصة لا تنال العلامة الكاملة", () => {
    expect(gradeField(stepField(14), "10,20,30")).toBe(0);
    expect(gradeField(stepField(14), "10,20,30,60,70")).toBe(0);
    expect(gradeField(stepField(15), "12,24")).toBe(0);
    expect(gradeField(stepField(14), "10,20,30,40,50,60")).toBe(2);
    expect(gradeField(stepField(14), "4,8,12,16,20,24,28,…,60")).toBe(2);
    expect(gradeField(stepField(15), "12,24,36")).toBe(2);
    expect(gradeField(stepField(15), "18,36")).toBe(2);
  });

  it("التعليل يمنح نصيب كل مفهوم مطلوب", () => {
    const f = questions[26].fields[1];
    expect(gradeField(f, "أضلاعه الأربعة متساوية وفيه زاوية قائمة")).toBe(2);
    expect(gradeField(f, "أضلاعه متساوية")).toBe(1);
    expect(gradeField(f, "لا أعرف")).toBe(0);
  });

  it("مراجعة المعلّم تبقى قادرة على تعديل الدرجة", () => {
    expect(grade(0, { "0:0": "wrong", "review:0:0": "2" })).toEqual([2]);
  });
});

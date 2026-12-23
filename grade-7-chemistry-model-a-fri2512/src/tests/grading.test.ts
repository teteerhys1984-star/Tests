import { describe, expect, it } from "vitest";
import { allBranches } from "../data/questions";
import { eqNum, grade } from "../lib/grading";
import { buildReport, computeResults } from "../lib/results";
import { branch, fullAnswers } from "./helpers";

describe("التصحيح", () => {
  it("الإجابة الكاملة 100 والفارغة 0", () => {
    const full = computeResults(fullAnswers());
    expect(full).toMatchObject({ score: 100, pct: 100, correct: 36, wrong: 0, blank: 0 });
    expect(computeResults({})).toMatchObject({ score: 0, correct: 0, wrong: 0, blank: 36 });
  });

  it("لا يتجاوز أي فرع علامته، وكل جزء يُحتسب مرة واحدة", () => {
    const full = fullAnswers();
    for (const b of allBranches) {
      const g = grade(b, full[b.id]);
      expect(g.awarded).toBe(b.weight);
      expect(new Set(g.subs.map((s) => s.id)).size).toBe(g.subs.length);
    }
  });

  it("العلامات الجزئية", () => {
    expect(grade(branch("q4b1"), { "h-p": "1", "li-n": "4", "li-e": "9" }).awarded).toBe(1);
    expect(grade(branch("q7b1"), { A: "6", Z: "12", X: "C" }).awarded).toBe(1);
    expect(grade(branch("q8b3"), [0, 2, 1, 3]).awarded).toBe(1.5);
  });

  it("الترتيب الناقص: علامة جزئية وحالة «مجاب» في التصحيح لا «غير مجاب»", () => {
    const g = grade(branch("q8b3"), [0, 2]);
    expect(g).toMatchObject({ awarded: 1.5, answered: true });
    expect(computeResults({ q8b3: [0, 2] }).blank).toBe(35);
  });

  it("كتابات عددية مكافئة", () => {
    for (const v of ["14", "١٤", "27-13", "27 − 13 = 14", "27–13", "14 نيوتروناً"]) expect(eqNum(v, "14"), v).toBe(true);
    for (const v of ["100000", "100,000", "100٬000", "100 000", "10^5", "10⁵", "n = 100000"]) expect(eqNum(v, "100000"), v).toBe(true);
    expect(eqNum("1,860", "1860")).toBe(true);
    for (const v of ["", "13", "1/100000", "10,000", "10^50", "10^4"]) expect(eqNum(v, "100000"), v).toBe(false);
  });

  it("بدائل مكافئة علمياً", () => {
    expect(grade(branch("q3b3"), { "0": "2", "1": "2", "2": "0" }).awarded).toBe(3);
    expect(grade(branch("q3b3"), { "0": "2", "1": "0", "2": "0" }).awarded).toBe(2);
    expect(grade(branch("q10b3"), { "0": "1", "1": "1", "2": "2" }).awarded).toBe(3);
    expect(grade(branch("q10b3"), { "0": "1", "1": "0", "2": "2" }).awarded).toBe(2);
    for (const v of ["1860", "1836", "1839", "1840"]) expect(grade(branch("q11b2"), v).awarded, v).toBe(3);
    for (const v of ["1800", "186", "2000"]) expect(grade(branch("q11b2"), v).awarded, v).toBe(0);
  });

  it("رمز العنصر حسّاس لحالة الأحرف ويُعرض كما كتبه الطالب", () => {
    const g = grade(branch("q12b1"), { A: "37", Z: "17", X: "Cl" });
    expect(g.awarded).toBe(3);
    expect(g.subs[2].student).toBe("Cl");
    for (const X of ["cl", "CL", "C"]) expect(grade(branch("q12b1"), { A: "37", Z: "17", X }).awarded).toBe(2);
  });
});

describe("تقرير TXT", () => {
  it("مقروء بلا LaTeX ويحوي كل الفروع والمجموع", () => {
    const txt = buildReport("طالب تجريبي", { ...fullAnswers(), q3b2: "10^5" });
    expect(txt).not.toMatch(/[$\\{}]/);
    expect(txt).toContain("10^5");
    expect(txt).toContain("رمز Cl");
    expect(txt.match(/^\[\d+\.\d\]/gm)).toHaveLength(36);
    expect(txt).toContain("المجموع الكلي: 100 من 100");
  });
});

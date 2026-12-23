import { describe, expect, it } from "vitest";
import { allBranches, questions, TOTAL_MARKS } from "../data/questions";
import { answerKey } from "../data/answers";
import { branch } from "./helpers";

/** جدول دوري مستقل عن المصدر: العدد الذري لكل رمز وارد */
const Z: Record<string, number> = { H: 1, Li: 3, C: 6, N: 7, Na: 11, Al: 13, S: 16, Cl: 17, K: 19, Fe: 26 };
const list = (id: string) => {
  const k = answerKey[id].answer;
  return k.kind === "list" ? k.values.map(Number) : [];
};
const text = (id: string) => {
  const k = answerKey[id].answer;
  return k.kind === "text" ? Number(k.value) : NaN;
};
const chosen = (id: string) => {
  const k = answerKey[id].answer;
  if (k.kind === "index") return branch(id).options![k.value];
  if (k.kind === "indices") return k.values.map((v, i) => branch(id).blanks![i].options[v]);
  return null;
};

describe("البنية كما في المصدر", () => {
  it("12 سؤالاً و36 فرعاً و100 علامة", () => {
    expect(questions).toHaveLength(12);
    expect(allBranches).toHaveLength(36);
    expect(TOTAL_MARKS).toBe(100);
    expect(questions.every((q, i) => q.number === i + 1 && q.branches.length === 3)).toBe(true);
    expect(new Set(allBranches.map((b) => b.id)).size).toBe(36);
    expect(Object.keys(answerKey).sort()).toEqual(allBranches.map((b) => b.id).sort());
  });
});

describe("تدقيق كيميائي مستقل", () => {
  it("كل رمز ذري في الأسئلة والشروحات عدده الذري صحيح وA ≥ Z", () => {
    const corpus = JSON.stringify([questions, answerKey]);
    const found = [...corpus.matchAll(/\^\{(\d+)\}_\{(\d+)\}\\+mathrm\{(\w+)\}/g)];
    expect(found.length).toBeGreaterThan(10);
    for (const [, a, z, x] of found) {
      expect(Number(z), x).toBe(Z[x]);
      expect(Number(a)).toBeGreaterThanOrEqual(Number(z));
    }
  });

  it("الحسابات: N = A − Z وA = Z + N وe = Z", () => {
    expect(list("q4b1")).toEqual([1, 1 - 1, 1, 3, 7 - 3, 3]);
    expect(text("q5b1")).toBe(11);
    expect(list("q6b1")).toEqual([13, 27 - 13]);
    expect(text("q6b2")).toBe(19 + 20);
    expect(chosen("q7b3")).toBe(`$${12 - 6}$`);
    expect(list("q8b1")).toEqual([26, 26, 56 - 26]);
    expect(chosen("q8b2")).toBe("$26$");
    expect(list("q9b1")).toEqual([17, 37 - 17, 17]);
    expect(text("q9b2")).toBe(16 + 16);
    expect(chosen("q9b3")).toContain("^{32}_{16}\\mathrm{S}");
    expect(text("q10b1")).toBe(26);
    expect(list("q12b2")).toEqual([3, 4, 3]);
    expect(answerKey.q7b1.answer).toMatchObject({ A: "12", Z: "6", X: "C" });
    expect(answerKey.q12b1.answer).toMatchObject({ A: "37", Z: "17", X: "Cl" });
  });

  it("المفاهيم والتعليلات مربوطة بأسئلتها الصحيحة", () => {
    expect(chosen("q1b1")).toContain("أصغر جزء من المادة يحمل خصائص العنصر النقي");
    expect(chosen("q1b2")).toEqual(["قطعًا", "أصغر جزء", "تحمل خصائص"]);
    expect(chosen("q2b3")).toEqual(["البروتونات والنيوترونات", "سالبة", "عدد البروتونات"]);
    expect(chosen("q3b3")).toEqual(["أصغر بكثير", "حول", "معظم حجم الذرّة"]);
    expect(chosen("q4b3")).toEqual(["عدد البروتونات", "عدد البروتونات في النواة", "يحدّد"]);
    expect(chosen("q5b3")).toEqual(["عدد البروتونات في نواة الذرّة", "عدد البروتونات", "من المستحيل"]);
    expect(chosen("q6b3")).toContain("عدد البروتونات وعدد النيوترونات");
    expect(chosen("q7b2")).toEqual(["أعلى", "أسفل", "في الوسط"]);
    expect(chosen("q10b3")).toEqual(["الإلكترونات", "عدد البروتونات", "عدد النيوترونات"]);
    expect(chosen("q11b1")).toBe("النواة");
    expect(chosen("q11b3")).toEqual(["أصغر بحدود 1860 مرة", "متقاربتان", "النواة"]);
    expect(chosen("q12b3")).toEqual(["أنواع", "أعداد", "العدد الذري"]);
    for (const id of ["q2b2", "q5b2", "q10b2"]) expect(answerKey[id].answer).toEqual({ kind: "bool", value: false });
  });
});

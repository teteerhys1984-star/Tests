/**
 * اختبارات شاشة المراجعة قبل التسليم: كشف غير المجاب فقط، دون كشف أي إجابة
 * أو تصحيح أو شرح.
 */
import { describe, expect, it } from "vitest";
import { EXAM, TOTAL_SUBPARTS } from "../data/exam";
import type { Answers } from "./grade";
import { countUnanswered, questionReadiness, unansweredParts } from "./review";

const allCorrect = (): Answers => {
  const a: Answers = {};
  for (const q of EXAM) for (const sp of q.subparts) a[sp.id] = sp.correct;
  return a;
};

describe("unanswered detection", () => {
  it("finds all 54 parts when nothing is answered", () => {
    const list = unansweredParts({});
    expect(list).toHaveLength(TOTAL_SUBPARTS);
    expect(list[0].id).toBe("1.1");
    expect(list[list.length - 1].id).toBe("10.5");
    expect(countUnanswered({})).toBe(54);
  });

  it("finds nothing when everything is answered (right or wrong)", () => {
    const wrong: Answers = {};
    for (const q of EXAM) for (const sp of q.subparts) wrong[sp.id] = "Z";
    expect(countUnanswered(wrong)).toBe(0);
    expect(countUnanswered(allCorrect())).toBe(0);
  });

  it("whitespace-only answers count as unanswered", () => {
    expect(countUnanswered({ "1.1": "   " })).toBe(54);
    expect(countUnanswered({ "1.1": "A", "1.2": " " })).toBe(53);
  });

  it("finds the exact missing ids in a partial attempt", () => {
    const a: Answers = { "1.1": "A", "1.2": "B", "5.1": "flexible" };
    const ids = unansweredParts(a).map((x) => x.id);
    expect(ids).not.toContain("1.1");
    expect(ids).not.toContain("1.2");
    expect(ids).not.toContain("5.1");
    expect(ids).toContain("1.3");
    expect(ids).toHaveLength(TOTAL_SUBPARTS - 3);
  });
});

describe("question readiness", () => {
  it("tracks per-question progress", () => {
    const a: Answers = { "2.1": "B", "2.2": "A", "2.3": "A", "2.4": "B", "2.5": "B" };
    const ready = questionReadiness(a);
    expect(ready).toHaveLength(10);
    const q2 = ready.find((r) => r.n === 2)!;
    expect(q2.complete).toBe(true);
    expect(q2.answeredCount).toBe(5);
    const q1 = ready.find((r) => r.n === 1)!;
    expect(q1.complete).toBe(false);
    expect(q1.unansweredIds).toEqual(["1.1", "1.2", "1.3", "1.4"]);
    expect(q1.answeredCount).toBe(0);
    expect(q1.totalCount).toBe(4);
  });
});

describe("review output never reveals answers", () => {
  it("lists only ids, numbers and titles — no correct answers, options or explanations", () => {
    const list = unansweredParts({});
    for (const item of list) {
      expect(Object.keys(item).sort()).toEqual(["id", "n", "questionTitle"]);
    }
    const readiness = questionReadiness({});
    for (const r of readiness) {
      expect(Object.keys(r).sort()).toEqual(["answeredCount", "complete", "n", "title", "totalCount", "unansweredIds"]);
    }
    // القيم مقتصرة على المعرّفات وأرقام المهام وعناوين الأسئلة المعروضة أصلًا في الاختبار
    const allowedTitles = new Set(EXAM.map((q) => q.title));
    for (const item of list) {
      expect(allowedTitles.has(item.questionTitle)).toBe(true);
      expect(item.id).toMatch(/^\d+\.\d+$/);
    }
    // لا يمرّ أي نص إجابة أو شرح أو خيار أو كلمة مفردات عبر مخرجات المراجعة
    const values = new Set<string>();
    const collect = (v: unknown) => {
      if (typeof v === "string") values.add(v);
      else if (Array.isArray(v)) v.forEach(collect);
      else if (v && typeof v === "object") Object.values(v).forEach(collect);
    };
    collect(list);
    collect(readiness);
    for (const q of EXAM) {
      for (const sp of q.subparts) {
        expect(values.has(sp.correct)).toBe(false);
        expect(values.has(sp.explanation)).toBe(false);
        if (sp.options) for (const op of sp.options) expect(values.has(op)).toBe(false);
        if (sp.vocabAr) expect(values.has(sp.vocabAr)).toBe(false);
      }
    }
  });
});

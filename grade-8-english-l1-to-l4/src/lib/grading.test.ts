/**
 * اختبارات محرك التصحيح: MCQ و/a/-/k/ والترجمة مع التطبيع والبدائل.
 * قواعد التصحيح من بيانات المصدر دون تغيير، بلا درجات جزئية داخل الفرع.
 */
import { describe, expect, it } from "vitest";
import { EXAM, TOTAL_MARKS, TOTAL_SUBPARTS, TOTAL_TIME_SEC, isTranslationCorrect, normalizeTranslation, type Subpart } from "../data/exam";
import { describeCorrectAnswer, describeStudentAnswer, gradeAll, gradeSubpart, summarize, type Answers } from "./grade";

const byId = (id: string): Subpart => {
  for (const q of EXAM) {
    for (const sp of q.subparts) if (sp.id === id) return sp;
  }
  throw new Error(`no subpart ${id}`);
};

describe("exam totals from source data", () => {
  it("has 10 questions, 54 subparts, 60 marks, 60 minutes", () => {
    expect(EXAM).toHaveLength(10);
    expect(TOTAL_SUBPARTS).toBe(54);
    expect(TOTAL_MARKS).toBe(60);
    expect(TOTAL_TIME_SEC).toBe(3600);
    const computed = EXAM.reduce((s, q) => s + q.subparts.reduce((a, b) => a + b.marks, 0), 0);
    expect(computed).toBe(TOTAL_MARKS);
    const count = EXAM.reduce((s, q) => s + q.subparts.length, 0);
    expect(count).toBe(TOTAL_SUBPARTS);
  });
});

describe("translation normalization (source rules unchanged)", () => {
  it("lowercases, trims, strips leading to, unifies hyphens and spaces, drops trailing punctuation", () => {
    expect(normalizeTranslation("  Innovations  ")).toBe("innovations");
    expect(normalizeTranslation("to hesitate")).toBe("hesitate");
    expect(normalizeTranslation("Self\u2010Esteem")).toBe("self esteem");
    expect(normalizeTranslation("self_esteem")).toBe("self esteem");
    expect(normalizeTranslation("continent.")).toBe("continent");
    expect(normalizeTranslation("MAGNIFICENT!")).toBe("magnificent");
  });

  it("accepts the correct answer and its listed alternatives only", () => {
    const selfEsteem = byId("5.3");
    expect(isTranslationCorrect("Self-Esteem", selfEsteem)).toBe(true);
    expect(isTranslationCorrect("self esteem", selfEsteem)).toBe(true);
    expect(isTranslationCorrect("selfesteem", selfEsteem)).toBe(true);
    expect(isTranslationCorrect("confidence", selfEsteem)).toBe(false);
    const hesitate = byId("5.4");
    expect(isTranslationCorrect("to hesitate", hesitate)).toBe(true);
    expect(isTranslationCorrect("hesitates", hesitate)).toBe(true);
    expect(isTranslationCorrect("", hesitate)).toBe(false);
    const innovative = byId("5.1");
    expect(isTranslationCorrect("innovation", innovative)).toBe(true);
    expect(isTranslationCorrect("inventions", innovative)).toBe(false);
  });
});

describe("gradeSubpart", () => {
  it("grades mcq by letter regardless of case", () => {
    const sp = byId("1.1");
    expect(gradeSubpart(sp, { "1.1": "A" }).status).toBe("correct");
    expect(gradeSubpart(sp, { "1.1": "a" }).status).toBe("correct");
    expect(gradeSubpart(sp, { "1.1": "B" }).status).toBe("wrong");
    expect(gradeSubpart(sp, { "1.1": "X" }).status).toBe("wrong");
  });

  it("grades choice2 /s/ vs /k/", () => {
    expect(gradeSubpart(byId("8.1"), { "8.1": "A" }).ok).toBe(true); // city = /s/
    expect(gradeSubpart(byId("8.2"), { "8.2": "B" }).ok).toBe(true); // corn = /k/
    expect(gradeSubpart(byId("8.2"), { "8.2": "A" }).ok).toBe(false);
    expect(gradeSubpart(byId("8.3"), { "8.3": "a" }).ok).toBe(true);
  });

  it("empty = unanswered = 0 marks; no partial credit within a part", () => {
    const sp = byId("6.1"); // 2 marks
    const res = gradeSubpart(sp, {});
    expect(res.status).toBe("unanswered");
    expect(res.got).toBe(0);
    const wrong = gradeSubpart(sp, { "6.1": "A" }); // correct is C
    expect(wrong.got).toBe(0);
    const right = gradeSubpart(sp, { "6.1": "C" });
    expect(right.got).toBe(2);
  });
});

describe("summarize", () => {
  const allCorrect = (): Answers => {
    const a: Answers = {};
    for (const q of EXAM) for (const sp of q.subparts) a[sp.id] = sp.correct;
    return a;
  };

  it("perfect attempt: 60/60, 100%, 54 correct", () => {
    const s = summarize(allCorrect());
    expect(s.score).toBe(60);
    expect(s.pct).toBe(100);
    expect(s.correct).toBe(54);
    expect(s.incorrect).toBe(0);
    expect(s.unanswered).toBe(0);
    expect(s.fullQuestions).toBe(10);
  });

  it("empty attempt: 0/60, 54 unanswered", () => {
    const s = summarize({});
    expect(s.score).toBe(0);
    expect(s.pct).toBe(0);
    expect(s.unanswered).toBe(54);
    expect(s.wrongQuestions).toBe(10);
  });

  it("mixed attempt counts at subpart level and adds up to 54", () => {
    const a: Answers = { "1.1": "A", "1.2": "A" /* wrong, correct is C */, "5.1": "innovations" };
    const s = summarize(a);
    expect(s.correct + s.incorrect + s.unanswered).toBe(54);
    expect(s.correct).toBe(2);
    expect(s.incorrect).toBe(1);
    expect(s.unanswered).toBe(51);
    expect(s.score).toBe(2);
    expect(s.pct).toBeCloseTo((2 / 60) * 100, 5);
    // سؤال 1 جزئي
    expect(s.partialQuestions).toBeGreaterThanOrEqual(1);
  });

  it("gradeAll covers every question in order with per-question totals", () => {
    const results = gradeAll({});
    expect(results.map((r) => r.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const r of results) {
      expect(r.got + r.max).toBe(r.max); // got starts at 0
      expect(r.subparts.length).toBeGreaterThan(0);
    }
    expect(results.reduce((s, r) => s + r.max, 0)).toBe(60);
  });
});

describe("answer descriptions for report and payload", () => {
  it("describes mcq, choice2 and translation answers", () => {
    expect(describeCorrectAnswer(byId("1.1"))).toBe("A - ferry");
    expect(describeCorrectAnswer(byId("8.1"))).toBe("/s/");
    expect(describeCorrectAnswer(byId("5.1"))).toContain("innovations");
    expect(describeCorrectAnswer(byId("5.1"))).toContain("innovation");
    expect(describeStudentAnswer(byId("1.1"), { "1.1": "b" })).toBe("B - aircraft");
    expect(describeStudentAnswer(byId("8.2"), { "8.2": "B" })).toBe("/k/");
    expect(describeStudentAnswer(byId("5.2"), { "5.2": "Flexible" })).toBe("Flexible");
    expect(describeStudentAnswer(byId("5.2"), {})).toBe("(no answer)");
  });
});

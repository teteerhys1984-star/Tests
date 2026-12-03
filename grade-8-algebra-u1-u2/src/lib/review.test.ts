/**
 * اختبارات شاشة المراجعة: كشف الأسئلة/الأجزاء غير المجابة قبل التسليم،
 * دون عرض أي إجابات أو تصحيحات.
 */
import { describe, expect, it } from "vitest";
import { ALL_ITEMS, QUESTIONS } from "../data/exam";
import { isAnswered, type Answers } from "./grade";
import { correctAnswers } from "./test-helpers";
import { countUnanswered, questionReadiness, unansweredParts } from "./review";

describe("review readiness", () => {
  it("empty attempt → every item is unanswered (44)", () => {
    expect(countUnanswered({})).toBe(ALL_ITEMS.length);
    const readiness = questionReadiness({});
    expect(readiness).toHaveLength(QUESTIONS.length);
    for (const r of readiness) {
      expect(r.complete).toBe(false);
      expect(r.answeredCount).toBe(0);
    }
  });

  it("perfect attempt → ready to submit", () => {
    const answers = correctAnswers();
    expect(countUnanswered(answers)).toBe(0);
    for (const r of questionReadiness(answers)) {
      expect(r.complete).toBe(true);
      expect(r.answeredCount).toBe(r.totalCount);
    }
  });

  it("lists exactly the missing parts with question number, letter and title", () => {
    const answers = correctAnswers();
    delete answers["q1b"]; // السؤال 1 — الفرع ب
    delete answers["q5a"]; // السؤال 5 — الفرع أ
    delete answers["q10d2"]; // السؤال 10 — الفرع د
    const parts = unansweredParts(answers);
    expect(parts).toHaveLength(3);
    expect(countUnanswered(answers)).toBe(3);

    expect(parts[0]).toMatchObject({ itemId: "q1b", questionId: 1, letter: "ب" });
    expect(parts[1]).toMatchObject({ itemId: "q5a", questionId: 5, letter: "أ" });
    expect(parts[2]).toMatchObject({ itemId: "q10d2", questionId: 10, letter: "د" });
    for (const p of parts) {
      expect(p.title.length).toBeGreaterThan(0);
      expect(p.questionTag.length).toBeGreaterThan(0);
    }

    const readiness = questionReadiness(answers);
    expect(readiness.find((r) => r.questionId === 1)!.complete).toBe(false);
    expect(readiness.find((r) => r.questionId === 1)!.unanswered).toHaveLength(1);
    expect(readiness.find((r) => r.questionId === 4)!.complete).toBe(true);
  });

  it("partial answers still count: match/order need every slot", () => {
    const answers: Answers = correctAnswers();
    // مطابقة ناقصة: زوج واحد فقط
    answers["q2c"] = { m1: "r2" } as Answers[string];
    // ترتيب ناقص: عنصران من أربعة
    answers["q6d"] = ["o4", "o2"] as Answers[string];
    const parts = unansweredParts(answers).map((p) => p.itemId);
    expect(parts).toContain("q2c");
    expect(parts).toContain("q6d");
    expect(isAnswered(ALL_ITEMS.find((i) => i.id === "q2c")!, answers)).toBe(false);
  });

  it("review never exposes answers or corrections", () => {
    // شاشة المراجعة تعتمد على الحالة فقط: لا حقول إجابة صحيحة في مخرجاتها
    const parts = unansweredParts(correctAnswers());
    for (const p of parts) {
      expect(Object.keys(p).sort()).toEqual(
        ["itemId", "letter", "questionId", "questionTag", "title"].sort(),
      );
    }
  });
});

import { describe, expect, it } from "vitest";
import { EXAM_ID } from "../config";
import { LESSONS, QUESTIONS, TOTAL_MARKS } from "../exam/data";
import {
  type AttemptRecord,
  buildReviewSummary,
  buildTxtReport,
  correctAnswerText,
  gradeAttempt,
  isVocabCorrect,
  normalizeWord,
  STORAGE_KEYS,
  studentAnswerText,
} from "../exam/engine";

describe("grading, partial credit, review, storage keys, and TXT report", () => {
  it("normalizes vocabulary answers (case, trim, leading article, trailing punctuation)", () => {
    expect(normalizeWord("  The LAB. ")).toBe("lab");
    expect(normalizeWord("A Quiz Show!")).toBe("quiz show");
    expect(normalizeWord("an eye?")).toBe("eye");
    expect(normalizeWord("   ")).toBe("");
  });

  it("validates accepted vocabulary variants and rejects misspellings", () => {
    const vocab = QUESTIONS[7].subs;
    const byAr = (ar: string) => vocab.find((v) => v.ar === ar)!;

    expect(isVocabCorrect(byAr("مختبر"), "LAB")).toBe(true);
    expect(isVocabCorrect(byAr("مختبر"), "laboratory")).toBe(true);
    expect(isVocabCorrect(byAr("رسوم متحركة"), "Cartoon")).toBe(true);
    expect(isVocabCorrect(byAr("رسوم متحركة"), "cartoons")).toBe(true);
    expect(isVocabCorrect(byAr("برنامج مسابقات"), "the quiz show")).toBe(true);
    expect(isVocabCorrect(byAr("كرة السلة"), "Basket Ball")).toBe(true);
    expect(isVocabCorrect(byAr("يشمّ"), "smells")).toBe(true);
    expect(isVocabCorrect(byAr("العلوم"), "Science")).toBe(true);
    expect(isVocabCorrect(byAr("دائمًا"), "alwayss")).toBe(false);
    expect(isVocabCorrect(byAr("عائلة"), "")).toBe(false);
  });

  it("grades a full-mark attempt (56/56, 100%) and computes lesson distribution", () => {
    const all: Record<string, string> = {};
    for (const q of QUESTIONS) {
      for (const s of q.subs) all[s.id] = s.answer;
    }
    const g = gradeAttempt(all);
    expect(g.score).toBe(56);
    expect(g.max).toBe(TOTAL_MARKS);
    expect(g.percent).toBe(100);
    expect(g.percentageExact).toBe(100);
    expect(g.correct).toBe(56);
    expect(g.incorrect).toBe(0);
    expect(g.unanswered).toBe(0);
    expect(g.fullQuestions).toBe(10);
    expect(g.partialQuestions).toBe(0);
    expect(g.wrongQuestions).toBe(0);
    expect(g.lessons).toHaveLength(7);
    for (const lt of g.lessons) {
      expect(lt.awarded).toBe(lt.max);
      expect(lt.max).toBeGreaterThan(0);
      expect(lt.title).toContain(LESSONS[lt.lesson]);
    }
  });

  it("grades empty and partial attempts accurately without negative marking", () => {
    const empty = gradeAttempt({});
    expect(empty.score).toBe(0);
    expect(empty.percent).toBe(0);
    expect(empty.correct).toBe(0);
    expect(empty.incorrect).toBe(0);
    expect(empty.unanswered).toBe(56);
    expect(empty.wrongQuestions).toBe(10);

    const partial = gradeAttempt({
      q1a: "A", // correct
      q1b: "A", // wrong (answer is C)
      q3a: "always", // correct
      v1: "  Between. ", // correct
      v2: "wrongword", // wrong
      v3: "   ", // whitespace only -> unanswered
    });
    expect(partial.score).toBe(3);
    expect(partial.correct).toBe(3);
    expect(partial.incorrect).toBe(2);
    expect(partial.unanswered).toBe(51);
    expect(partial.questions[0].score).toBe(1);
    expect(partial.questions[0].max).toBe(4);
    expect(partial.partialQuestions).toBe(3);
    expect(partial.fullQuestions).toBe(0);
    expect(partial.wrongQuestions).toBe(7);
  });

  it("builds pre-submit review status without leaking answers or explanations", () => {
    const rev = buildReviewSummary({ q1a: "B", v1: "anything" });
    expect(rev.answeredTotal).toBe(2);
    expect(rev.unansweredTotal).toBe(54);
    expect(rev.totalSubs).toBe(56);
    expect(rev.questions[0].unansweredLabels).toEqual(["b", "c", "d"]);
    expect(rev.questions[7].unansweredLabels).toHaveLength(13);
    expect(rev.questions[7].unansweredLabels[0]).toBe("2");

    const serialized = JSON.stringify(rev);
    for (const q of QUESTIONS) {
      for (const s of q.subs) {
        expect(serialized).not.toContain(s.explain);
      }
    }
  });

  it("isolates storage keys by EXAM_ID", () => {
    for (const key of Object.values(STORAGE_KEYS)) {
      expect(key.startsWith(`${EXAM_ID}:`)).toBe(true);
    }
  });

  it("builds a complete UTF-8 BOM TXT report with lesson distribution and numeric vocab labels", () => {
    const rec: AttemptRecord = {
      id: "att-1",
      attemptId: "att-1",
      name: "Lina Ahmad",
      startedAt: 1700000000000,
      submittedAt: 1700001200000,
      durationSec: 1200,
      answers: { q1a: "A", v14: "basketball" },
      score: 2,
      percent: 4,
      correct: 2,
      incorrect: 0,
      unanswered: 54,
    };
    const txt = buildTxtReport(rec);
    expect(txt.charCodeAt(0)).toBe(0xfeff);
    expect(txt).toContain("Student name : Lina Ahmad");
    expect(txt).toContain("Final score  : 2 / 56  (4%)");
    expect(txt).toContain("LESSON DISTRIBUTION");
    expect(txt).toContain("Lesson 1: Back to School");
    expect(txt).toContain("Lesson 7: TV Programmes");
    expect(txt).toContain("14) كرة السلة  →  English");
    expect(txt).toContain("Eng. Somer Shaheen");
    expect(studentAnswerText(QUESTIONS[0].subs[0], "A")).toBe("A) cartoons");
    expect(correctAnswerText(QUESTIONS[7].subs[12])).toBe("laboratory / lab");
  });
});

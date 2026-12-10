import { describe, expect, it } from "vitest";
import { EXAM_ORDER, EXAM_QUESTIONS, QUESTIONS } from "../src/exam/content";
import { KEYS, META, PARTIAL_MARK_RULES } from "../src/exam/keys";
import { canon, gradeExam } from "../src/exam/grading";
import { buildReportText } from "../src/exam/report";
import { lessonOverlap, lessonTotals } from "../src/exam/lessons";
import { TOTAL_MARKS } from "../src/config";
import { allCorrectAnswers } from "./fixtures";
import type { PubSub } from "../src/exam/types";

const allSubs: PubSub[] = EXAM_QUESTIONS.flatMap((q) => q.subs);

describe("Grade 5 English L1-4-FRI structure", () => {
  it("has 16 main questions, 8 Curriculum and 8 Grammar, interleaved", () => {
    expect(EXAM_QUESTIONS).toHaveLength(16);
    expect(Object.keys(QUESTIONS)).toHaveLength(16);
    expect(new Set(EXAM_ORDER).size).toBe(16);
    const cats = EXAM_QUESTIONS.map((q) => META[q.id].category);
    expect(cats.filter((c) => c === "Curriculum")).toHaveLength(8);
    expect(cats.filter((c) => c === "Grammar")).toHaveLength(8);
    let run = 1;
    let maxRun = 1;
    cats.forEach((c, i) => {
      run = i > 0 && cats[i - 1] === c ? run + 1 : 1;
      maxRun = Math.max(maxRun, run);
    });
    expect(maxRun).toBeLessThanOrEqual(2);
  });

  it("totals exactly 100 marks across 97 sub-questions", () => {
    expect(allSubs).toHaveLength(97);
    expect(allSubs.reduce((a, s) => a + s.marks, 0)).toBe(TOTAL_MARKS);
  });

  it("covers curriculum lessons 1-4 and grammar lessons 1-8, 16-19", () => {
    const lessonsOf = (category: string) => {
      const set = new Set<number>();
      EXAM_QUESTIONS.filter((q) => META[q.id].category === category).forEach((q) =>
        META[q.id].lessons.forEach((l) => set.add(Number(/^Lesson (\d+)/.exec(l)![1]))),
      );
      return [...set].sort((a, b) => a - b);
    };
    expect(lessonsOf("Curriculum")).toEqual([1, 2, 3, 4]);
    expect(lessonsOf("Grammar")).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 16, 17, 18, 19]);
  });

  it("gives every sub-question a key and every choice a valid option", () => {
    expect(allSubs.every((s) => !!KEYS[s.id])).toBe(true);
    expect(Object.keys(KEYS)).toHaveLength(allSubs.length);
    for (const s of allSubs) {
      if (s.type === "choice") {
        expect(Number.isInteger(KEYS[s.id].correct)).toBe(true);
        expect(Number(KEYS[s.id].correct)).toBeLessThan(s.options!.length);
      } else if (s.type === "tf" || s.type === "select") {
        expect(s.options!).toContain(String(KEYS[s.id].correct));
      } else {
        expect((KEYS[s.id].accept ?? []).length).toBeGreaterThan(0);
      }
    }
  });

  it("keeps the order tokens consistent with the accepted sentences", () => {
    for (const s of allSubs.filter((x) => x.type === "order")) {
      const want = [...s.tokens!].map(canon).sort().join(" ");
      for (const accepted of KEYS[s.id].accept!) {
        expect(canon(accepted).split(" ").sort().join(" ")).toBe(want);
      }
    }
  });
});

describe("Grade 5 English L1-4-FRI grading", () => {
  it("scores a perfect answer sheet 100 / 100", () => {
    const result = gradeExam(KEYS, allCorrectAnswers());
    expect(result.total).toBe(100);
    expect(result.correct).toBe(result.subCount);
    expect(result.percentage).toBe(100);
  });

  it("scores an empty sheet 0 with every part unanswered", () => {
    const result = gradeExam(KEYS, {});
    expect(result.total).toBe(0);
    expect(result.unanswered).toBe(result.subCount);
  });

  it("accepts every listed alternative answer with full marks", () => {
    const perfect = allCorrectAnswers();
    for (const s of allSubs.filter((x) => x.type === "text" || x.type === "order")) {
      for (const alt of KEYS[s.id].accept ?? []) {
        const attempt = { ...perfect, [s.id]: alt };
        expect(gradeExam(KEYS, attempt).total, `${s.id}: ${alt}`).toBe(100);
      }
    }
  });

  it("awards exactly the listed partial credit", () => {
    const perfect = allCorrectAnswers();
    for (const s of allSubs) {
      for (const partial of KEYS[s.id].partial ?? []) {
        for (const alt of partial.accept) {
          const attempt = { ...perfect, [s.id]: alt };
          expect(gradeExam(KEYS, attempt).total, `${s.id}: ${alt}`).toBeCloseTo(100 - s.marks + partial.marks, 10);
        }
      }
    }
  });

  it("rejects wrong and near-miss answers", () => {
    const wrong: Record<string, string[]> = {
      "vocabulary.1": ["tongues", "mouth", "ear"],
      "vocabulary.5": ["sweet", "salty"],
      "vocabulary.10": ["cat", "dog"],
      "mine-or-my.e": ["it's", "his", "it is"],
      "mine-or-my.f": ["your", "mine"],
      "verb-forms.a": ["watchs", "watch", "watching"],
      "verb-forms.b": ["studys", "study"],
      "plural-possessive.a": ["librarys", "library"],
      "plural-possessive.c": ["tooths", "tooth"],
      "plural-possessive.e": ["womens'", "women", "woman's"],
      "conversation-errors.a": ["My sister don't like cold milk", "My sister doesn't likes cold milk"],
      "transform-it.a": ["Rana plays the piano.", "Rana doesn't playing the piano on Sundays."],
    };
    for (const [id, list] of Object.entries(wrong)) {
      for (const w of list) {
        const result = gradeExam(KEYS, { [id]: w });
        expect(result.total, `${id}: ${w}`).toBe(0);
      }
    }
  });

  it("treats a wrong choice answer as zero for that part", () => {
    const attempt = { ...allCorrectAnswers(), "rules-places.d": "A" };
    expect(gradeExam(KEYS, attempt).total).toBe(99);
  });
});

describe("Grade 5 English L1-4-FRI lessons and report", () => {
  it("splits lesson totals 15/9/14/14 curriculum and 48 grammar, with no overlap", () => {
    const result = gradeExam(KEYS, allCorrectAnswers());
    expect(lessonOverlap()).toBe(0);
    const lessons = lessonTotals(result);
    expect(lessons).toHaveLength(16);
    expect(lessons.reduce((a, l) => a + l.max, 0)).toBe(100);
    const byId = Object.fromEntries(lessons.map((l) => [l.title, l.max]));
    expect(byId["Lesson 1 · At School (Curriculum)"]).toBe(15);
    expect(byId["Lesson 2 · Family (Curriculum)"]).toBe(9);
    expect(byId["Lesson 3 · Daily Routines (Curriculum)"]).toBe(14);
    expect(byId["Lesson 4 · The Five Senses (Curriculum)"]).toBe(14);
  });

  it("builds a report that contains the exam title and totals", () => {
    const result = gradeExam(KEYS, allCorrectAnswers());
    const rules = Object.fromEntries(Object.entries(META).map(([id, m]) => [id, m.rules]));
    const report = buildReportText("Test Student", result, KEYS, rules, {
      startAt: new Date("2026-12-10T10:00:00.000Z"),
      submitAt: new Date("2026-12-10T10:01:15.000Z"),
    });
    expect(report).toContain("GRADE 5 ENGLISH L1-4-FRI");
    expect(report).toContain("Test Student");
    expect(report).toContain("Final Score: 100 / 100");
    expect(report).toContain("Elapsed seconds: 75");
    expect(report).toContain("LESSON TOTALS");
  });

  it("documents partial-mark rules for the teacher", () => {
    expect(PARTIAL_MARK_RULES.length).toBeGreaterThanOrEqual(5);
  });
});

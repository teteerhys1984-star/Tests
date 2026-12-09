import { describe, expect, it } from "vitest";
import { LESSONS, QUESTIONS, SOURCE_MAP, TOTAL_BRANCHES, TOTAL_MARKS } from "../data/questions";
import { EXAM_ID } from "../config";

describe("محتوى الاختبار المنقول من المصدر", () => {
  it("عشرة أسئلة رئيسية بمعرّفات فريدة وترتيبها محفوظ", () => {
    expect(QUESTIONS).toHaveLength(10);
    expect(QUESTIONS.map((q) => q.id)).toEqual(["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10"]);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(10);
  });

  it("تسعة وعشرون فرعاً بمعرّفات فريدة", () => {
    const ids = QUESTIONS.flatMap((q) => q.branches.map((b) => b.id));
    expect(ids).toHaveLength(29);
    expect(TOTAL_BRANCHES).toBe(29);
    expect(new Set(ids).size).toBe(29);
    expect(ids).toContain("q9b2");
  });

  it("مجموع العلامات الفعلي 50 علامة ويساوي مجموع علامات الأسئلة", () => {
    expect(TOTAL_MARKS).toBe(50);
    const perBranch = QUESTIONS.reduce((s, q) => s + q.branches.reduce((a, b) => a + b.marks, 0), 0);
    expect(perBranch).toBe(50);
    const perQuestion = QUESTIONS.reduce((s, q) => s + q.branches.reduce((a, b) => a + b.marks, 0), 0);
    expect(perQuestion).toBe(50);
    QUESTIONS.forEach((q) => {
      expect(q.marks).toBe(q.branches.reduce((a, b) => a + b.marks, 0));
    });
  });

  it("توزيع الدروس: كل درس له أسئلة وعلامات، ولا سؤال مزدوج الحساب", () => {
    const counts: Record<string, { branches: number; marks: number; questions: number }> = {};
    for (const lesson of Object.values(LESSONS)) {
      counts[lesson.title] = { branches: 0, marks: 0, questions: 0 };
    }
    QUESTIONS.forEach((q) => {
      counts[q.source.title].questions += 1;
      q.branches.forEach((b) => {
        counts[q.source.title].branches += 1;
        counts[q.source.title].marks += b.marks;
      });
    });
    // التوزيع الفعلي: 29 فرعاً و50 علامة موزّعة على الدروس الأربعة مرة واحدة لكل فرع.
    expect(counts).toEqual({
      "الحركة والسكون": { questions: 4, branches: 11, marks: 20 },
      "القوة والحركة": { questions: 2, branches: 6, marks: 10 },
      "القوى على حامل واحد": { questions: 2, branches: 7, marks: 10 },
      "العمل والاستطاعة": { questions: 2, branches: 5, marks: 10 },
    });
    const sumMarks = Object.values(counts).reduce((s, c) => s + c.marks, 0);
    expect(sumMarks).toBe(50); // كل سؤال مرتبط بدرس واحد فقط — لا ازدواج
    expect(Object.values(counts).reduce((s, c) => s + c.branches, 0)).toBe(29);
  });

  it("لا تلميحات ولا محتوى إجابة داخل شاشات الطالبة", () => {
    const blob = JSON.stringify(QUESTIONS);
    expect(blob).not.toContain("hint");
    expect(blob).not.toContain("تلميح");
    QUESTIONS.forEach((q) => {
      expect(q.branches.length).toBeGreaterThanOrEqual(2);
      q.branches.forEach((b) => {
        expect(b.prompt.trim().length).toBeGreaterThan(3);
        expect(b.solution.length).toBeGreaterThan(0);
        expect(b.answerLabel.trim().length).toBeGreaterThan(0);
        expect(b.marks).toBeGreaterThan(0);
        if (b.kind === "mcq") {
          expect(b.options).toHaveLength(4);
          expect(b.correctIndex).toBeGreaterThanOrEqual(0);
          expect(b.correctIndex).toBeLessThan(4);
        }
        if (b.kind === "tf") {
          expect(b.options).toEqual(["صح", "خطأ"]);
        }
        if (b.kind === "input") {
          expect((b.accepted ?? []).length).toBeGreaterThan(0);
          expect(b.unit?.length).toBeGreaterThan(0);
        }
        if (b.kind === "order") {
          expect((b.items ?? []).length).toBe((b.correctOrder ?? []).length);
          const itemIds = (b.items ?? []).map((it) => it.id).sort();
          expect([...(b.correctOrder ?? [])].sort()).toEqual(itemIds);
        }
      });
    });
  });

  it("كل سؤال موثّق بمرجع درس وخريطة المصدر للأسئلة العشرة", () => {
    expect(SOURCE_MAP).toHaveLength(10);
    SOURCE_MAP.forEach((m, i) => {
      expect(m.index).toBe(i + 1);
      expect(m.id).toBe(QUESTIONS[i].id);
      expect(m.lesson.length).toBeGreaterThan(0);
      expect(m.pages.length).toBeGreaterThan(0);
    });
  });

  it("هوية الاختبار الجديدة والمعلم والرسوم محفوظة", () => {
    expect(EXAM_ID).toBe("grade-7-physics-u1-l1-4-fri");
    expect(QUESTIONS.filter((q) => q.figure).map((q) => q.id)).toEqual(["q1", "q4", "q5", "q8"]);
    expect(QUESTIONS.filter((q) => q.figure).map((q) => q.figure)).toEqual([
      "forceVector",
      "stGraph",
      "resultant",
      "lift",
    ]);
  });
});

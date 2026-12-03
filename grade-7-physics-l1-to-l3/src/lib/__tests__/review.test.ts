/**
 * اختبارات شاشة المراجعة والنسبة والتقدير وتوزيع الدروس واستقلال التخزين وغياب التلميحات.
 */
import { describe, expect, it } from "vitest";
import { EXAM_ID } from "../../config";
import { LESSONS, QUESTIONS } from "../../data/exam";
import {
  gradeExam,
  gradeLabel,
  isSubAnswered,
  lessonTotals,
  percentageOf,
} from "../grading";
import { buildReport } from "../report";
import { STORAGE_KEY } from "../storage";
import { correctAnswers } from "./fixtures";

describe("النسبة والتقدير وتوزيع الدروس", () => {
  it("النسبة = الدرجة من 100 برقم عشري واحد", () => {
    const answers = correctAnswers();
    delete answers["q2a"]; // -4
    delete answers["q6b"]; // -3
    const result = gradeExam("طالب", QUESTIONS, answers, 1000, Date.now());
    expect(result.total).toBe(93);
    expect(percentageOf(result)).toBe(93);
  });

  it("سلّم التقدير مطابق لعقد grade5-math-unit1", () => {
    expect(gradeLabel(100)).toBe("ممتاز");
    expect(gradeLabel(95)).toBe("ممتاز");
    expect(gradeLabel(94.9)).toBe("جيد جداً");
    expect(gradeLabel(85)).toBe("جيد جداً");
    expect(gradeLabel(75)).toBe("جيد");
    expect(gradeLabel(65)).toBe("مقبول");
    expect(gradeLabel(50)).toBe("ضعيف");
    expect(gradeLabel(49.9)).toBe("يحتاج إلى دعم");
    expect(gradeLabel(0)).toBe("يحتاج إلى دعم");
  });

  it("توزيع الدروس الثلاثة مجموعه 100 ويطابق درجات الأسئلة", () => {
    const result = gradeExam("طالب", QUESTIONS, correctAnswers(), 1000, Date.now());
    const totals = lessonTotals(result);
    expect(totals).toHaveLength(3);
    expect(totals.reduce((s, t) => s + t.awarded, 0)).toBe(100);
    expect(totals.reduce((s, t) => s + t.max, 0)).toBe(100);
    for (const t of totals) {
      const expectedMax = QUESTIONS.filter((q) => q.lesson === t.lesson).reduce(
        (s, q) => s + q.marks,
        0
      );
      expect(t.max).toBe(expectedMax);
      expect(t.awarded).toBe(expectedMax); // إجابات صحيحة كاملة
    }
    // عناوين الدروس من سجل المنهج
    expect(LESSONS[1].title).toBe("الحركة والسكون");
    expect(LESSONS[2].title).toBe("القوة والحركة");
    expect(LESSONS[3].title).toBe("القوى على حامل واحد");
  });

  it("التقرير يتضمّن النسبة والتقدير وتوزيع الدروس", () => {
    const result = gradeExam("طالب", QUESTIONS, correctAnswers(), 1000, Date.now());
    const report = buildReport(result);
    expect(report).toContain("النسبة المئوية: 100%");
    expect(report).toContain("التقدير: ممتاز");
    expect(report).toContain("توزيع العلامات حسب الدروس:");
    expect(report).toContain("الدرس الأول: الحركة والسكون");
    expect(report).toContain("Grade 7 Physics L1 to L3");
  });
});

describe("منطق المراجعة (اكتمال الأجزاء)", () => {
  it("كل جزء يُفحص مستقلًا لعرضه في المراجعة", () => {
    const answers = correctAnswers();
    for (const q of QUESTIONS) {
      for (const sub of q.subs) {
        expect(isSubAnswered(sub, answers)).toBe(true);
      }
    }
    delete answers["q1a"];
    const q1 = QUESTIONS.find((q) => q.id === "q1")!;
    expect(isSubAnswered(q1.subs[0], answers)).toBe(false);
    expect(isSubAnswered(q1.subs[1], answers)).toBe(true);
  });

  it("التسليم من المراجعة يقبل أجزاء غير مُجابة (تُحسب صفرًا)", () => {
    const answers = correctAnswers();
    delete answers["q10c"];
    const result = gradeExam("طالب", QUESTIONS, answers, 1000, Date.now());
    expect(result.total).toBe(97);
    const q10 = result.questions.find((q) => q.id === "q10")!;
    expect(q10.earned).toBe(6);
  });
});

describe("استقلال التخزين والمعرّفات", () => {
  it("EXAM_ID مطابق لاسم المجلد ومفتاح التخزين مستقل", () => {
    expect(EXAM_ID).toBe("grade-7-physics-l1-to-l3");
    expect(STORAGE_KEY).toBe("grade-7-physics-l1-to-l3.exam.v1");
    expect(STORAGE_KEY).not.toContain("physics7");
  });
});

describe("غياب التلميحات (Hints)", () => {
  it("لا يوجد أي حقل hint في بيانات الأسئلة", () => {
    const raw = JSON.stringify(QUESTIONS);
    // لا حقل hint في الكائنات (نص التلميحات نفسه غير موجود أصلًا في المصدر)
    expect(raw).not.toContain('"hint"');
    for (const q of QUESTIONS) {
      for (const sub of q.subs) {
        expect("hint" in sub).toBe(false);
      }
    }
  });

  it("شرح الحل والتغذية الراجعة بعد التسليم محفوظة (ليست تلميحات)", () => {
    for (const q of QUESTIONS) {
      for (const sub of q.subs) {
        expect(sub.solution.length).toBeGreaterThan(0);
        expect(sub.explanation.trim().length).toBeGreaterThan(10);
      }
    }
  });
});

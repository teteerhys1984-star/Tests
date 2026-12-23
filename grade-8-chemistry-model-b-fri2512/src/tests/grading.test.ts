import { describe, expect, it } from "vitest";
import { ALL_PARTS } from "@/data/quiz";
import {
  describeStudentAnswer,
  gradeExam,
  normalizeDistribution,
  normalizeFormula,
  type AnswerMap,
} from "@/lib/grading";
import { PERFECT } from "./fixtures";

const scoreOf = (answers: AnswerMap, partId: string) =>
  gradeExam(answers).parts.find((p) => p.partId === partId)!;

describe("التصحيح والعلامات", () => {
  it("الإجابات النموذجية = 100/100 و36 فرعاً صحيحاً، وبلا إجابات = 0", () => {
    const full = gradeExam(PERFECT);
    expect(full.total).toBe(100);
    expect(full.totalMarks).toBe(100);
    expect(full.percent).toBe(100);
    expect(full.correctCount).toBe(36);
    expect(full.wrongCount).toBe(0);
    expect(full.unansweredCount).toBe(0);
    const empty = gradeExam({});
    expect(empty.total).toBe(0);
    expect(empty.unansweredCount).toBe(36);
  });

  it("حذف أي فرع واحد يُنقص علامته وحدها (لا احتساب مزدوج)", () => {
    for (const { part } of ALL_PARTS) {
      const copy: AnswerMap = { ...PERFECT };
      delete copy[part.id];
      expect(scoreOf(copy, part.id).score, part.id).toBe(0);
      expect(gradeExam(copy).total, part.id).toBeCloseTo(100 - part.marks, 6);
    }
  });

  it("علامات جزئية مستقلة: فراغات ومطابقة وتصنيف وتوزيع وصيغة", () => {
    // q1c: فراغ واحد من ثلاثة (1.5 من 4.5)
    const q1c = scoreOf({ q1c: { blanks: ["تحوّل", null, null] } }, "q1c");
    expect(q1c.score).toBe(1.5);
    // q7a مطابقة واحدة من ثلاث (1 من 3)
    expect(scoreOf({ q7a: { match: { "0": "2" } } }, "q7a").score).toBe(1);
    // q10c تصنيف واحد من ثلاثة (1 من 3)
    expect(scoreOf({ q10c: { classify: { "1": "ناتج الاحتراق غير التام" } } }, "q10c").score).toBe(1);
    // q9c توزيع: سويتان صحيحتان من ثلاث (2.67 من 4)
    expect(scoreOf({ q9c: { text: "2-8-2" } }, "q9c").score).toBe(2.67);
    // q3c صيغة بالرموز الصحيحة وأرقام سفلية خاطئة (نصف العلامة 1.75 من 3.5)
    expect(scoreOf({ q3c: { text: "AlO" } }, "q3c").score).toBe(1.75);
    // ترتيب خاطئ لا علامة له
    expect(scoreOf({ q3c: { text: "O3Al2" } }, "q3c").score).toBe(0);
    // رموز بترتيبها مع خطأ في القوس/الأرقام السفلية: نصف العلامة حسب معيار المصدر
    expect(scoreOf({ q7c: { text: "Al2SO43" } }, "q7c").score).toBe(1.75);
    expect(scoreOf({ q7c: { text: "SO4Al2" } }, "q7c").score).toBe(0);
  });

  it("صيغ مكافئة مقبولة: أرقام عربية/سفلية، وتوزيع بفواصل مختلفة", () => {
    expect(normalizeFormula("Al₂O₃")).toBe("Al2O3");
    expect(scoreOf({ q3c: { text: "Al₂O₃" } }, "q3c").score).toBe(3.5);
    expect(normalizeDistribution("2, 8, 3")).toBe("2-8-3");
    expect(scoreOf({ q9c: { text: "٢-٨-٣" } }, "q9c").score).toBe(4);
    expect(scoreOf({ q7c: { text: "Al2(SO4)3" } }, "q7c").score).toBe(3.5);
  });

  it("خيار لويس بلا نص يُوصف بحرفه بدل فراغ في التقرير والتفاصيل", () => {
    const part = ALL_PARTS.find(({ part }) => part.id === "q5a")!.part;
    expect(describeStudentAnswer(part, { mcq: "a" })).toBe("تمثيل لويس (أ)");
    const res = gradeExam({ q5a: { mcq: "a" } }).parts.find((p) => p.partId === "q5a")!;
    expect(res.details[0].student).toBe("تمثيل لويس (أ)");
    expect(res.details[0].expected).toBe("تمثيل لويس (أ)");
  });
});

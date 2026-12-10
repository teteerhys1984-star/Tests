import { describe, expect, it } from "vitest";
import { ORDERED_QUESTIONS, findField } from "@/lib/exam/data";
import { gradeExam, gradeField, gradeLabel } from "@/lib/exam/grade";
import type { Answers } from "@/lib/exam/types";

function modelAnswers(): Answers {
  const answers: Answers = {};
  for (const q of ORDERED_QUESTIONS) for (const p of q.parts) for (const f of p.fields) answers[f.id] = f.kind === "text" ? f.model ?? "" : f.correct;
  return answers;
}

describe("التصحيح الآلي", () => {
  it("يمنح العلامة الكاملة لكل الإجابات النموذجية", () => {
    const result = gradeExam("طالب تجريبي", modelAnswers());
    expect(result.earned).toBe(98);
    expect(result.max).toBe(98);
    expect(result.percent).toBe(100);
    expect(result.gradeLabel).toBe("Excellent");
    expect(result.counts).toEqual({ correct: 80, partial: 0, wrong: 0, blank: 0 });
    expect(result.questions.every((q) => q.status === "full")).toBe(true);
  });

  it("يمنح صفراً للاختبار الفارغ", () => {
    const result = gradeExam("طالب تجريبي", {});
    expect(result.earned).toBe(0);
    expect(result.counts.blank).toBe(80);
    expect(result.gradeLabel).toBe("Needs Support");
  });

  it("صحح فروع السؤال الأول المعدلة", () => {
    expect(gradeField(findField("q1b1")!.field, "نحصل على المعنى الأجمل").earned).toBe(3);
    expect(gradeField(findField("q1b1")!.field, "نرى").earned).toBe(0);
    expect(gradeField(findField("q1c1")!.field, findField("q1c1")!.field.model).earned).toBe(2.5);
    expect(gradeField(findField("q1c1")!.field, "فعل مضارع مرفوع").earned).toBe(1.5);
    expect(gradeField(findField("q1c2")!.field, findField("q1c2")!.field.model).earned).toBe(2.5);
  });

  it("صحح الفرع D البديل في السؤال الثاني", () => {
    const f = findField("q2d1")!.field;
    expect(gradeField(f, "الطفلُ يجلسُ على المقعدِ.").earned).toBe(2);
    expect(gradeField(f, "الطفل على المقعد").earned).toBe(1);
  });

  it("صحح السؤال الخامس دون كشف الإجابتين في الواجهة", () => {
    expect(gradeField(findField("q5c1")!.field, "شواطئ").earned).toBe(1);
    expect(gradeField(findField("q5c2")!.field, "زوارق").earned).toBe(1);
    expect(gradeField(findField("q5c3")!.field, "الوقوف والتعاون").earned).toBe(1);
    expect(gradeField(findField("q5c3")!.field, "الوقوف").earned).toBe(0.5);
    expect(gradeField(findField("q5c3")!.field, "اللعب والسفر").earned).toBe(0);
  });

  it("صحح الفرع C البديل في السؤال الثامن", () => {
    expect(gradeField(findField("q8c1")!.field, "جسم").earned).toBe(0.5);
    expect(gradeField(findField("q8c2")!.field, "تقارب").earned).toBe(0.5);
    expect(gradeField(findField("q8c3")!.field, "روابط").earned).toBe(1);
  });

  it("يطبق حدود التقديرات المطلوبة", () => {
    expect(gradeLabel(95)).toBe("Excellent");
    expect(gradeLabel(85)).toBe("Very Good");
    expect(gradeLabel(75)).toBe("Good");
    expect(gradeLabel(65)).toBe("Acceptable");
    expect(gradeLabel(50)).toBe("Weak");
    expect(gradeLabel(49.9)).toBe("Needs Support");
  });
});

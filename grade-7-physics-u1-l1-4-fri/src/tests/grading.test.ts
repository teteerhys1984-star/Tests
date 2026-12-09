import { describe, expect, it } from "vitest";
import { QUESTIONS } from "../data/questions";
import { describeAnswer, gradeBranch, gradeLabel, gradeTest, isAnswered, normalizeInput } from "../lib/grading";
import { buildReport } from "../lib/report";
import { correctAnswers, correctValue, wrongValue } from "./fixtures";

describe("التصحيح الآلي", () => {
  it("مفتاح الإجابات الكامل يعطي 50/50", () => {
    const r = gradeTest(correctAnswers());
    expect(r.total).toBe(50);
    expect(r.max).toBe(50);
    expect(r.percent).toBe(100);
    expect(r.correctBranches).toBe(29);
    expect(r.wrongBranches).toBe(0);
    expect(r.unansweredBranches).toBe(0);
    expect(r.grade).toBe("ممتاز");
    r.questions.forEach((q) => expect(q.earned).toBe(q.max));
  });

  it("كل الإجابات الخاطئة تعطي صفراً دون خصم", () => {
    const answers = Object.fromEntries(
      QUESTIONS.flatMap((q) => q.branches.map((b) => [b.id, wrongValue(b)])),
    );
    const r = gradeTest(answers);
    expect(r.total).toBe(0);
    expect(r.wrongBranches).toBe(29);
    expect(r.correctBranches).toBe(0);
  });

  it("الأجزاء غير المجابة تُحسب صفراً دون خصم", () => {
    const r = gradeTest({});
    expect(r.total).toBe(0);
    expect(r.unansweredBranches).toBe(29);
    expect(r.percent).toBe(0);
  });

  it("الدرجات الجزئية الفعلية لكل فرع مستقلة", () => {
    const answers = correctAnswers();
    const half = QUESTIONS[0].branches[0].id;
    answers[half] = wrongValue(QUESTIONS[0].branches[0]);
    const r = gradeTest(answers);
    expect(r.total).toBe(50 - QUESTIONS[0].branches[0].marks);
    expect(r.wrongBranches).toBe(1);
    expect(r.questions[0].earned).toBe(r.questions[0].max - QUESTIONS[0].branches[0].marks);
  });

  it("الاختيار من متعدد وصح/خطأ والترتيب والإدخال تُقيَّم بدقة", () => {
    QUESTIONS.forEach((q) =>
      q.branches.forEach((b) => {
        const good = gradeBranch(b, correctValue(b));
        expect(good.correct).toBe(true);
        expect(good.earned).toBe(b.marks);
        const bad = gradeBranch(b, wrongValue(b));
        expect(bad.correct).toBe(false);
        expect(bad.earned).toBe(0);
      }),
    );
    const order = QUESTIONS.flatMap((q) => q.branches).find((b) => b.kind === "order")!;
    expect(gradeBranch(order, order.correctOrder).correct).toBe(true);
    expect(gradeBranch(order, [...order.correctOrder!].reverse()).correct).toBe(false);
  });

  it("تطبيع الإدخال الرقمي: أرقام عربية، فواصل، ووحدات لاحقة", () => {
    expect(normalizeInput("١٢")).toBe("12");
    expect(normalizeInput("12 m/s")).toBe("12");
    expect(normalizeInput(" 0 ")).toBe("0");
    expect(normalizeInput("٢٠")).toBe("20");
    const q2b2 = QUESTIONS.flatMap((q) => q.branches).find((b) => b.id === "q2b2")!;
    expect(gradeBranch(q2b2, "٢٠").correct).toBe(true);
    expect(gradeBranch(q2b2, "20 m/s").correct).toBe(true);
  });

  it("وصف الإجابة والتقدير", () => {
    const mcq = QUESTIONS[0].branches[0];
    expect(describeAnswer(mcq, String(mcq.correctIndex))).toContain("B)");
    expect(describeAnswer(mcq, undefined)).toBe("— لم تُجب —");
    expect(gradeLabel(95)).toBe("ممتاز");
    expect(gradeLabel(80)).toBe("جيد جداً");
    expect(gradeLabel(70)).toBe("جيد");
    expect(gradeLabel(55)).toBe("مقبول");
    expect(gradeLabel(20)).toBe("يحتاج إلى مزيد من المراجعة");
  });

  it("isAnswered يفرّق بين الفارغ والمُجاب (بما فيه الصفر والترتيب)", () => {
    const branches = QUESTIONS.flatMap((q) => q.branches);
    expect(isAnswered(branches[0], undefined)).toBe(false);
    expect(isAnswered(branches[0], "")).toBe(false);
    expect(isAnswered(branches[0], "0")).toBe(true);
    const order = branches.find((b) => b.kind === "order")!;
    expect(isAnswered(order, [])).toBe(false);
    expect(isAnswered(order, order.correctOrder as string[])).toBe(true);
  });

  it("تقرير TXT يحوي العلامة النهائية وكل الأسئلة والفروع", () => {
    const report = buildReport("طالبة تجريبية", correctAnswers());
    expect(report).toContain("اسم الطالبة: طالبة تجريبية");
    expect(report).toContain("العلامة النهائية: 50 من 50");
    expect(report).toContain("Grade 7 Physics U1 L1-4-FRI — grade-7-physics-u1-l1-4-fri");
    for (let i = 1; i <= 10; i += 1) expect(report).toContain(`السؤال ${i} —`);
    expect(report.match(/\[الفقرة/g)?.length).toBe(29);
    expect(report).not.toMatch(/\\\(|\\mathrm|\\dfrac/);
  });
});

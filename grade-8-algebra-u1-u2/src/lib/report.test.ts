/**
 * اختبارات التلخيص والتقرير: النسبة، التقدير، توزيع العلامات حسب الدروس،
 * ونص التقرير العربي المشترك بين تنزيل TXT وحمولة الإرسال.
 */
import { describe, expect, it } from "vitest";
import { QUESTIONS, TOTAL_POINTS, TOTAL_QUESTIONS } from "../data/exam";
import { gradeExam } from "./grade";
import { correctAnswers } from "./test-helpers";
import {
  buildReport,
  describeCorrectAnswer,
  describeStudentAnswer,
  gradeLabel,
  lessonRows,
  partTitle,
  statusFromScores,
  summarize,
  texToPlain,
} from "./report";

const START = 1_700_000_000_000;

function reportWith(answers: ReturnType<typeof correctAnswers>) {
  const result = gradeExam(answers);
  return buildReport({
    name: "سارة العلي",
    startTs: START,
    submittedAt: START + 125_000,
    answers,
    result,
  });
}

describe("gradeLabel (نفس عتبات grade5-math-unit1)", () => {
  it("maps percentages to the reference labels", () => {
    expect(gradeLabel(100)).toBe("ممتاز");
    expect(gradeLabel(95)).toBe("ممتاز");
    expect(gradeLabel(94.9)).toBe("جيد جداً");
    expect(gradeLabel(85)).toBe("جيد جداً");
    expect(gradeLabel(84.9)).toBe("جيد");
    expect(gradeLabel(75)).toBe("جيد");
    expect(gradeLabel(74.9)).toBe("مقبول");
    expect(gradeLabel(65)).toBe("مقبول");
    expect(gradeLabel(64.9)).toBe("ضعيف");
    expect(gradeLabel(50)).toBe("ضعيف");
    expect(gradeLabel(49.9)).toBe("يحتاج إلى دعم");
    expect(gradeLabel(0)).toBe("يحتاج إلى دعم");
  });
});

describe("summarize", () => {
  it("perfect attempt → 100/100, 10 full questions, 44 correct subparts", () => {
    const sum = summarize(gradeExam(correctAnswers()));
    expect(sum.total).toBe(100);
    expect(sum.max).toBe(TOTAL_POINTS);
    expect(sum.percentage).toBe(100);
    expect(sum.full).toBe(TOTAL_QUESTIONS);
    expect(sum.partial).toBe(0);
    expect(sum.wrong).toBe(0);
    expect(sum.correctSubparts).toBe(44);
    expect(sum.unansweredSubparts).toBe(0);
  });

  it("empty attempt → all subparts unanswered", () => {
    const sum = summarize(gradeExam({}));
    expect(sum.total).toBe(0);
    expect(sum.percentage).toBe(0);
    expect(sum.wrong).toBe(TOTAL_QUESTIONS);
    expect(sum.unansweredSubparts).toBe(44);
  });

  it("percentage uses one decimal like the reference", () => {
    const answers = correctAnswers();
    delete answers["q5a"]; // 2/100 point lost
    const sum = summarize(gradeExam(answers));
    expect(sum.total).toBe(98);
    expect(sum.percentage).toBe(98);
    expect(sum.wrongSubparts).toBe(0);
    expect(sum.unansweredSubparts).toBe(1);
  });

  it("statusFromScores classifies correctly", () => {
    expect(statusFromScores(false, 0, 2)).toBe("unanswered");
    expect(statusFromScores(true, 2, 2)).toBe("correct");
    expect(statusFromScores(true, 1, 2)).toBe("partial");
    expect(statusFromScores(true, 0, 2)).toBe("incorrect");
  });
});

describe("lessonRows (توزيع العلامات حسب الدروس)", () => {
  it("max marks sum to the total and awarded matches the score", () => {
    const answers = correctAnswers();
    delete answers["q1b"];
    delete answers["q10c"];
    const result = gradeExam(answers);
    const rows = lessonRows(result);
    expect(rows.reduce((s, r) => s + r.max, 0)).toBe(100);
    expect(rows.reduce((s, r) => s + r.awarded, 0)).toBe(result.total);
    // كل درس في المصدر يمثّله سؤال واحد → 10 أسئلة = 10 صفوف
    const titles = new Set(QUESTIONS.map((q) => q.ref.lesson));
    expect(rows).toHaveLength(titles.size);
    for (const r of rows) expect(r.unit.length).toBeGreaterThan(0);
  });
});

describe("texToPlain / partTitle / describe*", () => {
  it("converts the LaTeX used in the source to plain Arabic-report text", () => {
    expect(texToPlain("\\frac{5}{12}")).toBe("(5/12)");
    expect(texToPlain("-\\frac{8}{27}")).toBe("-(8/27)");
    expect(texToPlain("10^{7}")).toBe("10^7");
    expect(texToPlain("\\sqrt{\\frac{49}{64}}")).toBe("√((49/64))");
    expect(texToPlain("a\\times10^{n}")).toBe("a×10^n");
  });

  it("partTitle prefers the label, then the tex, then the kind label", () => {
    for (const q of QUESTIONS) {
      for (const sp of q.subparts) {
        for (const it of sp.items) {
          expect(partTitle(it).length).toBeGreaterThan(0);
          expect(partTitle(it)).not.toMatch(/\$/);
        }
      }
    }
  });

  it("describes student and correct answers as plain text", () => {
    const q1 = QUESTIONS[0];
    const mc = q1.subparts[0].items[0];
    expect(describeStudentAnswer(mc, "b")).toBe("-(5/4)");
    expect(describeCorrectAnswer(mc)).toBe("-(5/4)");
    const input = q1.subparts[1].items[0];
    expect(describeStudentAnswer(input, "1/12")).toBe("1/12");
    expect(describeStudentAnswer(input, undefined)).toBe("(بدون إجابة)");
    expect(describeCorrectAnswer(input)).toBe("1/12");
  });
});

describe("buildReport", () => {
  it("contains identity, totals, percentage, grade, lesson breakdown and footer", () => {
    const text = reportWith(correctAnswers());
    expect(text).toContain("اسم الطالب: سارة العلي");
    expect(text).toContain("النتيجة: 100 / 100");
    expect(text).toContain("النسبة المئوية: 100%");
    expect(text).toContain("التقدير: ممتاز");
    expect(text).toContain("عدد الأسئلة: 10");
    expect(text).toContain("عدد البنود المُجابة: 44 من 44");
    expect(text).toContain("توزيع العلامات حسب الدروس");
    expect(text).toContain("المهندس سومر شاهين — 0930215022");
    // كل سؤال وكل بند له سطر في التقرير
    for (const q of QUESTIONS) {
      expect(text).toContain(`السؤال ${q.id} — ${q.tag}`);
    }
  });

  it("shows the elapsed time as HH:MM:SS", () => {
    const text = reportWith({});
    expect(text).toContain("الزمن المستغرق: 00:02:05");
  });

  it("keeps solution and rule text (post-answer feedback, not hints)", () => {
    const text = reportWith(correctAnswers());
    expect(text).toContain("الحل:");
    expect(text).toContain("القاعدة:");
    expect(text).toContain("خطأ شائع:");
  });
});

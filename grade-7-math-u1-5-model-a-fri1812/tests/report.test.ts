import { describe, expect, it } from "vitest";
import { QUESTIONS, TOTAL_MARKS, TOTAL_PARTS } from "../src/data";
import { buildReport, plain } from "../src/lib/report";
import { gradeAll } from "../src/lib/grading";
import { buildPayload } from "../src/lib/submit";
import { completeAnswers, emptyAnswers, quizMeta } from "./fixtures";

const r = String.raw;

describe("TXT report", () => {
  it("contains identity, score, per-question breakdown, and solutions", () => {
    const answers = completeAnswers();
    const tot = gradeAll(QUESTIONS, answers);
    const text = buildReport(quizMeta.studentName, QUESTIONS, answers, tot);
    expect(text).toContain(quizMeta.studentName);
    expect(text).toContain("العلامة: 100 من 100");
    expect(text).toContain("الفروع الصحيحة كاملة: 45");
    expect(text).toContain("من 45 فرعًا");
    for (let i = 1; i <= 15; i++) expect(text).toContain(`السؤال ${i} —`);
    expect(text).toContain("الحل الصحيح وخطوات الحل");
    expect(text).toContain("طرق بديلة مقبولة");
    expect(text).toContain("إجابة الطالبة");
    // لا يبقى رياضيات خام LaTeX في التقرير النصي
    expect(text).not.toContain("$");
    expect(text).not.toContain("\\frac");
  });

  it("reports the real score for a partial attempt", () => {
    const answers = emptyAnswers();
    const tot = gradeAll(QUESTIONS, answers);
    const text = buildReport("طالبة", QUESTIONS, answers, tot);
    expect(text).toContain("العلامة: 0 من 100");
    expect(text).toContain("(لم تُجب)");
    expect(text).toContain("غير مجاب");
  });

  it("reportText inside the payload equals the downloaded report", () => {
    const answers = completeAnswers();
    const tot = gradeAll(QUESTIONS, answers);
    const report = buildReport(quizMeta.studentName, QUESTIONS, answers, tot);
    const payload = buildPayload({ ...quizMeta, answers, reportText: report });
    expect(payload.reportText).toBe(report);
    // وبدون reportText يُبنى تلقائيًا بنفس المحتوى
    const auto = buildPayload({ ...quizMeta, attemptId: "x", answers, reportText: undefined });
    expect(auto.reportText).toBe(report);
  });
});

describe("plain() math-to-text conversion", () => {
  it("converts common LaTeX constructs to readable text", () => {
    expect(plain(r`$-4+9-12+5$`)).toBe("-4+9-12+5");
    expect(plain(r`\dfrac{23}{24}`)).toBe("(23)/(24)");
    expect(plain(r`$24\times150=3600$`)).toBe("24×150=3600");
    expect(plain(r`$9.775\div2.3=4.25$`)).toBe("9.775÷2.3=4.25");
    expect(plain(r`$3.15\times10^{7}$`)).toBe("3.15×10^(7)");
    expect(plain("حرارة $-2^\\circ\\text{C}$")).toBe("حرارة -2^°C");
    expect(plain(r`$(d_1)\parallel(d_2)$`)).toBe("(d_1)∥(d_2)");
    expect(plain(r`$x\le 5$`)).toBe("x≤ 5");
    expect(plain("نص عربي بسيط")).toBe("نص عربي بسيط");
  });

  it("leaves no $ or backslash behind", () => {
    for (const q of QUESTIONS) {
      const chunks = [q.intro, ...q.parts.flatMap((p) => [p.prompt, ...p.key.solution])];
      for (const c of chunks) {
        const t = plain(c);
        expect(t).not.toContain("$");
        expect(t).not.toContain("\\");
      }
    }
  });
});

describe("exam totals used by the report and payload agree", () => {
  it("TOTAL_MARKS and TOTAL_PARTS are the single source of truth", () => {
    expect(TOTAL_MARKS).toBe(100);
    expect(TOTAL_PARTS).toBe(45);
    const sum = QUESTIONS.reduce((s, q) => s + q.parts.reduce((t, p) => t + p.marks, 0), 0);
    expect(sum).toBe(TOTAL_MARKS);
    const parts = QUESTIONS.reduce((s, q) => s + q.parts.length, 0);
    expect(parts).toBe(TOTAL_PARTS);
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { QUESTIONS, EXAM_META, TOTAL_MARKS, LESSONS } from "../src/data/exam";
import { examTotal, gradeExam, gradePart, parseFrac, parseLin, parseNum, questionMarks } from "../src/lib/grading";
import { lessonTotals, unitTotals } from "../src/lib/distribution";
import { buildReport } from "../src/lib/report";
import { STORAGE_ATTEMPT, STORAGE_HISTORY, STORAGE_MUTED, TEACHER_PASSWORD, type Answers, type Attempt, type Part } from "../src/lib/types";

const source = (name: string) => readFileSync(fileURLToPath(new URL(`../../7th-Math-U1-U2-U3/${name}`, import.meta.url)), "utf8");
const perfectAnswers = (): Answers => {
  const answers: Answers = {};
  for (const q of QUESTIONS) for (const b of q.branches) for (const p of b.parts) {
    switch (p.kind) {
      case "mc": case "tf": answers[p.id] = p.correct; break;
      case "num": answers[p.id] = String(p.expected); break;
      case "lin": answers[p.id] = `${p.a}x+${p.b}`; break;
      case "frac": {
        const d = [1, 2, 3, 4, 5, 6, 8, 10, 12, 20, 100].find((d) => Math.abs(Math.round(p.expected * d) / d - p.expected) < 1e-9) ?? 1;
        answers[p.id] = { n: String(Math.round(p.expected * d)), d: String(d) }; break;
      }
      case "order": answers[p.id] = [...p.correctOrder]; break;
      case "plot": answers[p.id] = { x: p.x, y: p.y }; break;
    }
  }
  return answers;
};
const attempt = (answers: Answers = {}): Attempt => ({
  attemptId: "test-attempt-1", name: "طالب تجريبي", startedAt: Date.UTC(2026, 11, 5, 8),
  endsAt: Date.UTC(2026, 11, 5, 8, 45), answers, current: 0, submitted: true,
  submittedAt: Date.UTC(2026, 11, 5, 8, 20), elapsedSec: 1200,
});

describe("مطابقة المصدر والبنية والعلامات", () => {
  it("ملفات الأسئلة والرسومات مطابقة byte-for-byte للمصدر", () => {
    expect(source("src/data/exam1.ts")).toBe(readFileSync(new URL("../src/data/exam1.ts", import.meta.url), "utf8"));
    expect(source("src/data/exam2.ts")).toBe(readFileSync(new URL("../src/data/exam2.ts", import.meta.url), "utf8"));
    expect(source("src/components/Figures.tsx")).toBe(readFileSync(new URL("../src/components/Figures.tsx", import.meta.url), "utf8"));
    expect(readFileSync(new URL("../src/index.css", import.meta.url), "utf8").startsWith(source("src/index.css"))).toBe(true);
  });

  it("10 أسئلة و45 فرعاً و73 جزءاً و100 علامة، بترتيب المصدر", () => {
    expect(QUESTIONS.map((q) => q.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(EXAM_META.branchCount).toBe(45);
    expect(EXAM_META.partCount).toBe(73);
    expect(TOTAL_MARKS).toBe(100);
    expect(examTotal(QUESTIONS)).toBe(100);
    expect(QUESTIONS.map(questionMarks)).toEqual([10, 8, 10, 10, 10, 10, 12, 9, 10, 11]);
    const ids = QUESTIONS.flatMap((q) => q.branches.flatMap((b) => b.parts.map((p) => p.id)));
    expect(new Set(ids).size).toBe(73);
    expect(new Set(QUESTIONS.flatMap((q) => q.refs.map((r) => r.lesson))).size).toBe(13);
  });

  it("التوزيع المرجعي يوضح التداخل دون تغيير المجموع النهائي", () => {
    const result = gradeExam(QUESTIONS, perfectAnswers());
    expect(result.score).toBe(100);
    expect(unitTotals(result).map((u) => u.max)).toEqual([51, 20, 40]);
    expect(unitTotals(result).map((u) => u.questionNumbers)).toEqual([[2, 4, 7, 9, 10], [3, 6], [1, 5, 8, 10]]);
    expect(lessonTotals(result).reduce((s, l) => s + l.max, 0)).toBe(131);
    expect(lessonTotals(result).every((l) => l.awarded === l.max)).toBe(true);
    expect(Object.keys(LESSONS)).toHaveLength(13);
  });

  it("لا توجد تلميحات أثناء الحل", () => {
    expect(readFileSync(new URL("../src/components/PartInput.tsx", import.meta.url), "utf8")).not.toContain("order-hint");
    expect(readFileSync(new URL("../src/screens/StartScreen.tsx", import.meta.url), "utf8")).not.toContain("تلميح");
  });
});

describe("التصحيح الرياضي والتقرير", () => {
  it("يقبل الكسور المكافئة والعبارات الجبرية والأرقام العربية", () => {
    expect(parseFrac({ n: "-7", d: "20" })).toBe(-0.35);
    expect(parseFrac({ n: "-35", d: "100" })).toBe(-0.35);
    expect(parseFrac({ n: "5", d: "0" })).toBeNull();
    expect(parseLin("8+5x")).toEqual({ a: 5, b: 8 });
    expect(parseLin("-6x+8")).toEqual({ a: -6, b: 8 });
    expect(parseLin("5x8")).toBeNull();
    expect(parseNum("−٤")).toBe(-4);
  });

  it("العلامة الجزئية للترتيب والتعيين صحيحة", () => {
    const order = QUESTIONS.flatMap((q) => q.branches.flatMap((b) => b.parts)).find((p) => p.id === "q2b1") as Part;
    expect(gradePart(order, [0, 2, 1, 3])).toEqual({ status: "partial", earned: 1, max: 2 });
    const plot = QUESTIONS.flatMap((q) => q.branches.flatMap((b) => b.parts)).find((p) => p.id === "q10c1") as Part;
    expect(gradePart(plot, { x: 2, y: 2 })).toEqual({ status: "partial", earned: 1, max: 2 });
  });

  it("التقرير يشمل كل الأسئلة والفروع والدروس ويوضح التداخل", () => {
    const text = buildReport(attempt(perfectAnswers()));
    expect(text.match(/الإجابة الصحيحة:/g)).toHaveLength(73);
    expect(text.match(/الفرع \d+ \[/g)).toHaveLength(45);
    for (const lesson of Object.values(LESSONS)) expect(text).toContain(lesson.title);
    expect(text).toContain("مرجعي متداخل ولا يُجمع للحصول على العلامة النهائية");
    expect(text).toContain("test-attempt-1");
  });

  it("المفاتيح المستقلة وكلمة المعلم المحددة", () => {
    expect(STORAGE_ATTEMPT).toBe("g7math_u1u2u3_attempt_v1");
    expect(STORAGE_HISTORY).toBe("g7math_u1u2u3_history_v1");
    expect(STORAGE_MUTED).toBe("g7math_u1u2u3_muted_v1");
    expect(TEACHER_PASSWORD).toBe("somer173");
  });
});

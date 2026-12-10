import { describe, expect, it } from "vitest";
import { QUESTIONS } from "../data/quiz";
import { buildSubmission, gradeAll } from "../lib/grading";
import type { AnswerMap, AnswerValue } from "../types";

/** إجابة نموذجية كاملة لكل فرع. */
function perfectAnswers(): AnswerMap {
  const answers: AnswerMap = {};
  for (const q of QUESTIONS) {
    for (const part of q.parts) {
      switch (part.kind) {
        case "mcq":
          answers[part.id] = part.correct;
          break;
        case "multi":
          answers[part.id] = part.options.map((_, i) => i).filter((i) => part.correct[i]);
          break;
        case "tf":
          answers[part.id] = part.correct;
          break;
        case "fields":
          answers[part.id] = Object.fromEntries(part.fields.map((f) => [f.id, f.accepted[0]]));
          break;
        case "match":
          answers[part.id] = Object.fromEntries(part.rows.map((r) => [r.id, r.correct]));
          break;
        case "order":
          answers[part.id] = [...part.correctOrder];
          break;
        case "short":
          answers[part.id] =
            "نعم، الذرّة متعادلة لأن عدد الإلكترونات يساوي عدد البروتونات، فعدد البروتونات 6 وعدد الإلكترونات 6";
          break;
      }
    }
  }
  return answers;
}

describe("التصحيح", () => {
  it("إجابة كاملة = 100/100", () => {
    const sub = buildSubmission("طالبة تجريبية", perfectAnswers(), 1);
    expect(sub.score).toBe(100);
    expect(sub.total).toBe(100);
    expect(sub.percentage).toBe(100);
    expect(sub.blank).toBe(0);
  });

  it("فراغ كامل = 0/100", () => {
    const sub = buildSubmission("طالبة تجريبية", {}, 1);
    expect(sub.score).toBe(0);
    expect(sub.blank).toBe(33);
  });

  it("علامات جزئية: فرع fields واحد من ثلاثة", () => {
    const answers = perfectAnswers();
    // q4p2: الليثيوم — أخطئ في النيوترونات فقط
    answers["q4p2"] = { p: "3", n: "5", e: "3" } as AnswerValue;
    const results = gradeAll(answers);
    const q4 = results.find((r) => r.questionId === "q4")!;
    const part = q4.parts.find((p) => p.partId === "q4p2")!;
    expect(part.earned).toBe(2);
    expect(part.points).toBe(3);
    expect(part.status).toBe("partial");
  });

  it("إجابة نصية مكافئة علمياً تُقبل (أرقام عربية مشرقية)", () => {
    const answers = perfectAnswers();
    answers["q1p2"] = { z: "١١" } as AnswerValue;
    const results = gradeAll(answers);
    const q1 = results.find((r) => r.questionId === "q1")!;
    const part = q1.parts.find((p) => p.partId === "q1p2")!;
    expect(part.earned).toBe(2);
  });
});

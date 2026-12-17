import { describe, expect, it } from "vitest";
import { ALL_BRANCHES } from "../src/exam/data";
import { buildReport, plain } from "../src/lib/report";
import { completeAnswers } from "./fixtures";

describe("TXT report", () => {
  it("contains student, score and every branch with key + explanation", () => {
    const text = buildReport("طالب اختباري", completeAnswers());
    expect(text).toContain("اسم الطالب: طالب اختباري");
    expect(text).toContain("العلامة: 100 من 100");
    for (const b of ALL_BRANCHES) expect(text).toContain(`الفرع ${b.q}.${b.b}`);
    expect(text).toContain("التفسير العلمي");
    expect(text).not.toContain("$");
  });
  it("plain() strips KaTeX dollars/backslashes", () => {
    expect(plain("قيمة $A = 9 + 10$ نهائية")).not.toContain("$");
  });
});

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EXAM_ID } from "../src/config";

describe("عزل التخزين المحلي", () => {
  const app = readFileSync("src/App.tsx", "utf8");
  it("كل مفاتيح localStorage مبنية على EXAM_ID", () => {
    const keys = [...app.matchAll(/KEY\.\w+/g)].map((m) => m[0]);
    expect(keys.length).toBeGreaterThan(0);
    expect(app).toContain("`${EXAM_ID}:state:v1`");
    expect(app).toContain("`${EXAM_ID}:attempts:v1`");
    expect(app).toContain("`${EXAM_ID}:mute:v1`");
    expect(app).toContain("`${EXAM_ID}:lastPayload:v1`");
  });
  it("لا توجد مفاتيح عامة قديمة (math8 / mute) في التطبيق", () => {
    expect(app).not.toMatch(/"math8/);
    expect(app).not.toMatch(/getItem\("mute"\)|setItem\("mute"/);
  });
  it("مفاتيح هذا الاختبار لا تطابق مفاتيح اختبار آخر", () => {
    for (const other of [
      "grade-8-math-pre-exam-model-a",
      "grade-8-math-model-a-EXAM",
      "grade5-math-unit1",
      "grade-7f-math-model-a-pe-review",
    ]) {
      expect(EXAM_ID.startsWith(other)).toBe(false);
    }
  });
});

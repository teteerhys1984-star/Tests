import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE } from "../src/config";

describe("العزل والاستعادة", () => {
  const app = readFileSync("src/App.tsx", "utf8");

  it("معرّف الاختبار والعنوان كما هو مطلوب", () => {
    expect(EXAM_ID).toBe("grade-8-math-pre-exam-model-c");
    expect(EXAM_TITLE).toBe("8th-Math-Pre-EXAM-Model-C");
  });

  it("كل مفاتيح التخزين المحلي مسبوقة بمعرّف هذا الاختبار", () => {
    for (const suffix of ["state", "attempts", "mute", "lastPayload"]) {
      expect(app).toContain(`"grade-8-math-pre-exam-model-c:${suffix}:v1"`);
    }
    expect(app).toContain("const STORE = KEY.state");
  });

  it("لا تبقى مفاتيح المصدر العامة (math8-aplus / mute) ولا نداء الخادم", () => {
    expect(app).not.toMatch(/math8-aplus/);
    expect(app).toMatch(/localStorage\.setItem\(KEY\.mute/);
    expect(app).not.toMatch(/getItem\("mute"\)/);
    expect(app).not.toMatch(/\/api\/exam/);
  });

  it("الحفظ والاستعادة يشملان الإجابات والاسم والفهرس ووقت البدء", () => {
    expect(app).toMatch(/JSON\.stringify\(\{ answers, name, idx, startAt \}\)/);
    expect(app).toMatch(/St\(String\(d\.startAt \|\| ""\)\)/);
    expect(app).toMatch(/V\("exam"\)/);
  });

  it("المحاولات تُحفظ محلياً وتُستعاد في بوابة المعلم", () => {
    expect(app).toMatch(/localStorage\.setItem\(KEY\.attempts/);
    expect(app).toMatch(/R\(loadRows\(\)\)/);
    expect(app).toMatch(/TEACHER_PASSWORD/);
  });

  it("مفاتيح هذا الاختبار لا تتقاطع مع اختبارات أخرى", () => {
    for (const other of [
      "grade-8-math-pre-exam-model-a",
      "grade-8-math-pre-exam-model-b",
      "grade-8-math-model-a-EXAM",
      "grade5-math-unit1",
    ]) {
      expect(EXAM_ID.startsWith(other)).toBe(false);
      expect(other.startsWith(EXAM_ID)).toBe(false);
    }
  });
});

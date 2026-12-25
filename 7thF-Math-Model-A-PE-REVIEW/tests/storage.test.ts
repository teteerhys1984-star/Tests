import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { EXAM_ID } from "../src/config";

describe("عزل التخزين المحلي", () => {
  it("معرّف الاختبار الجديد", () => {
    expect(EXAM_ID).toBe("grade-7f-math-model-a-pe-review");
  });

  it("كل مفاتيح localStorage في التطبيق مسبوقة بـ EXAM_ID عبر NS", () => {
    const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
    expect(app).toContain('const NS = EXAM_ID + ":";');
    // لا يوجد أي استدعاء localStorage مباشر بمفتاح نصي خارج الدوال المغلّفة
    const direct = app.match(/localStorage\.(getItem|setItem|removeItem)\(\s*"/g) ?? [];
    expect(direct).toHaveLength(0);
  });

  it("مفاتيح الحمولات المعلّقة تحمل EXAM_ID ولا تتداخل مع اختبار آخر", () => {
    const submit = readFileSync(new URL("../src/submit.ts", import.meta.url), "utf8");
    expect(submit).toContain("export const PENDING_PREFIX = `pending:${EXAM_ID}:`;");
    expect(`pending:${EXAM_ID}:x`.startsWith("pending:grade-5-math-unit1:")).toBe(false);
  });
});

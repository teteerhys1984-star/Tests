import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { EXAM_ID } from "../src/config";
import { PENDING_PREFIX } from "../src/submit";

describe("عزل التخزين المحلي", () => {
  it("معرّف الاختبار", () => {
    expect(EXAM_ID).toBe("grade-7f-math-model-c-theo-pe-review");
  });

  it("كل مفاتيح localStorage في التطبيق مسبوقة بـ EXAM_ID عبر NS", () => {
    const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
    expect(app).toContain('const NS = EXAM_ID + ":";');
    // لا يوجد أي استدعاء localStorage مباشر بمفتاح نصي خارج الدوال المغلّفة بـ NS
    const direct = app.match(/localStorage\.(getItem|setItem|removeItem)\(\s*"/g) ?? [];
    expect(direct).toHaveLength(0);
  });

  it("مفاتيح الحمولات المعلّقة تحمل EXAM_ID ولا تتداخل مع اختبار آخر", () => {
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(PENDING_PREFIX.startsWith("pending:grade-5-math-unit1:")).toBe(false);
    expect(PENDING_PREFIX.startsWith("pending:grade-7f-math-model-b-pe-review:")).toBe(false);
  });
});

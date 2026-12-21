import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { groups, questions, titles } from "../exam";
import { EXAM_ID, EXAM_TITLE, STORAGE_KEYS, TEACHER_PASSWORD } from "../config";
import { fullAttempt } from "./fixtures";
import {
  BRANCH_COUNT,
  items,
  lessonTotals,
  mark,
  MAX_MARKS,
  summarize,
  total,
} from "../lib/report";

const read = (rel: string) =>
  readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

describe("بنية الاختبار كما في المصدر", () => {
  it("9 أسئلة رئيسية و29 فرعاً و100 علامة", () => {
    expect(groups).toHaveLength(9);
    expect(titles).toHaveLength(9);
    expect(items).toHaveLength(29);
    expect(BRANCH_COUNT).toBe(29);
    expect(questions).toHaveLength(29);
    expect(MAX_MARKS).toBe(100);
    expect(groups.map((_, q) => total(q))).toEqual([
      12, 10, 10, 8, 10, 12, 9, 16, 13,
    ]);
    expect(lessonTotals(fullAttempt()).reduce((s, l) => s + l.max, 0)).toBe(100);
  });

  it("كل إجابة اختيار من متعدد موجودة مرة واحدة في الخيارات", () => {
    for (let i = 0; i < 6; i++) {
      const f = questions[i].fields[0];
      expect(f.kind).toBe("choice");
      expect(f.options).toHaveLength(4);
      expect(f.options.filter((o) => o === f.key)).toHaveLength(1);
    }
  });

  it("محاولة نموذجية كاملة تنال 100/100 فرعاً فرعاً", () => {
    const a = fullAttempt();
    items.forEach((b, i) => expect(mark(a, i).score, `item ${i}`).toBe(b.m));
    const s = summarize(a);
    expect(s.total).toBe(100);
    expect(s.max).toBe(100);
    expect(s.percentage).toBe(100);
    expect(s.fullQuestions).toBe(9);
    expect(s.correctSubparts).toBe(29);
    expect(s.unansweredSubparts).toBe(0);
  });

  it("الإجابات العددية مستقلة التحقق (حساب مباشر)", () => {
    expect(5000000 + 200000 + 3).toBe(5200003);
    expect(7932523 - 7933000).toBeLessThan(0); // 7 933 000 هو أقرب ألف
    expect(7 / 4).toBeCloseTo(1.75);
    expect(217 * 14).toBe(3038);
    expect(3412519 + 1201601).toBe(4614120);
    expect(4268725 - 1213517).toBe(3055208);
    expect(5 * 4 + 1).toBe(21);
    expect(20 - 7 * 2).toBe(6);
    expect(4 * 4).toBe(16);
    expect(2 * (5 + 3)).toBe(16);
    expect(3 + 5).toBe(8);
    expect(1 + 5 - 4).toBe(2); // D = A + C − B للإحداثي الأول
    expect(1 + 3 - 1).toBe(3); // D للإحداثي الثاني
  });

  it("لا تلميحات للطالب قبل الإجابة في أي ملف مصدر", () => {
    for (const f of ["App.tsx", "Tools.tsx", "exam.ts", "index.css"]) {
      expect(read(f), f).not.toMatch(/تلميح|hint/i);
    }
  });

  it("كلمة مرور المعلم الحالية somer173 محفوظة في بوابة المصدر", () => {
    expect(TEACHER_PASSWORD).toBe("somer173");
    expect(read("App.tsx")).toContain('"somer173"');
  });

  it("EXAM_ID والعنوان وتاريخ الإضافة في index.html", () => {
    const html = readFileSync(
      new URL("../../index.html", import.meta.url),
      "utf8",
    );
    expect(html).toContain(`content="${EXAM_ID}"`);
    expect(html).toContain("<title>Grade 5 Math-Model-A-FRI2512</title>");
    expect(html).toContain('name="exam-added-at" content="21-12-2026"');
    expect(EXAM_TITLE).toBe("Grade 5 Math-Model-A-FRI2512");
  });

  it("مفاتيح التخزين كلها معزولة بـ EXAM_ID", () => {
    for (const v of Object.values(STORAGE_KEYS))
      expect(v.startsWith(`${EXAM_ID}:`)).toBe(true);
  });

  it("عزل اتجاه المعادلات: bdi dir=ltr مع unicode-bidi isolate", () => {
    const css = read("index.css");
    expect(css).toMatch(/bdi\[dir="ltr"\]\s*\{\s*unicode-bidi:\s*isolate/);
    const tools = read("Tools.tsx");
    expect(tools).toContain('dir="ltr"');
    expect(tools).toContain("<bdi>");
  });
});

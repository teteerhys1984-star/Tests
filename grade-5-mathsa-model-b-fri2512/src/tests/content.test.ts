import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gradeField, groups, lessons, questions, titles } from "../exam";
import { EXAM_ID, EXAM_TITLE, STORAGE_KEYS, TEACHER_PASSWORD } from "../config";
import { fullAttempt } from "./fixtures";
import {
  BRANCH_COUNT,
  FIELD_COUNT,
  items,
  lessonMaxima,
  lessonOverlap,
  lessonTotals,
  mark,
  MAX_MARKS,
  summarize,
  total,
} from "../lib/report";

const read = (rel: string) =>
  readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

describe("بنية المصدر وتوزيع العلامات", () => {
  it("29 سؤالاً في 9 مجموعات و57 حقلاً و100 علامة", () => {
    expect(groups).toHaveLength(9);
    expect(titles).toHaveLength(9);
    expect(questions).toHaveLength(29);
    expect(items).toHaveLength(29);
    expect(BRANCH_COUNT).toBe(29);
    expect(FIELD_COUNT).toBe(57);
    expect(questions.reduce((n, q) => n + q.fields.length, 0)).toBe(57);
    expect(MAX_MARKS).toBe(100);
    expect(groups.map((_, q) => total(q))).toEqual([
      12, 10, 10, 10, 10, 12, 10, 14, 12,
    ]);
  });

  it("توزيع الدروس العشرة مجموع 100 بلا تداخل", () => {
    const maxima = lessonMaxima();
    expect(maxima).toHaveLength(10);
    expect(maxima.map((l) => l.max)).toEqual([9, 13, 14, 12, 10, 9, 10, 7, 8, 8]);
    expect(maxima.reduce((s, l) => s + l.max, 0)).toBe(100);
    expect(lessonOverlap()).toEqual([]);
    expect(lessonTotals(fullAttempt()).reduce((s, l) => s + l.max, 0)).toBe(100);
    expect(lessons).toHaveLength(10);
  });

  it("مفاتيح الاختيار موجودة في خياراتها و29 سؤالاً تنال علاماتها كاملة", () => {
    for (const q of questions) {
      for (const f of q.fields) {
        if (f.kind === "choice") {
          expect(f.options, f.label).toContain(f.key);
          expect(f.options.filter((o) => o === f.key)).toHaveLength(1);
        }
        if (f.kind === "multi") {
          for (const n of f.key.match(/\d/g) || []) expect(f.options).toContain(n);
        }
      }
    }
    const a = fullAttempt();
    items.forEach((b, i) => expect(mark(a, i).score, `question ${i + 1}`).toBe(b.m));
    const s = summarize(a);
    expect(s.total).toBe(100);
    expect(s.max).toBe(100);
    expect(s.fullQuestions).toBe(29);
    expect(s.correctSubparts).toBe(57);
    expect(s.unansweredSubparts).toBe(0);
  });

  it("تصنيف الكسور غير الاعتيادية مصحّح دون تغيير بقية الخيارات", () => {
    const fields = questions[16].fields;
    for (const j of [0, 4]) {
      expect(fields[j].key).toBe("كسر غير عادي");
      expect(fields[j].options).toContain("كسر غير عادي");
      expect(gradeField(fields[j], "كسر غير عادي")).toBe(fields[j].marks);
    }
    expect(fields[2].key).toBe("كسر عادي");
    expect(fields[2].options).not.toContain("كسر غير عادي");
  });

  it("حسابات رياضية مستقلة عن دوال التصحيح", () => {
    expect(4780215).toBeGreaterThan(4780125);
    expect(5 / 6).toBeGreaterThan(7 / 9);
    expect(4 / 10).toBe(2 / 5);
    expect(5 / 9).toBeLessThan(7 / 12);
    expect(54 / 1000).toBe(0.054);
    expect(0.8).toBe(800 / 1000);
    expect(1250 * 42).toBe(52500);
    expect(5 * 163 * 20).toBe(16300);
    expect(60 % 4).toBe(0);
    expect(60 % 6).toBe(0);
    expect(60 % 10).toBe(0);
    expect(36 % 12).toBe(0);
    expect(36 % 18).toBe(0);
    expect(3 / 8).toBeLessThan(5 / 12);
    expect(0.54 > 0.5 && 0.5 > 0.45 && 0.45 > 0.405).toBe(true);
    expect(14 * 99).toBe(1386);
    expect(72 % 8).toBe(0);
    expect(72 % 12).toBe(0);
    expect(24 % 8).toBe(0);
    expect(24 % 12).toBe(0);
    expect(14 / 4).toBe(3.5);
    expect(24 / 4).toBe(6);
    expect(24 / 2 - 7).toBe(5);
  });
});

describe("سلامة التكامل والعرض", () => {
  it("لا تلميح قبل الإجابة بعد إزالة التلميح الوحيد", () => {
    const tools = read("Tools.tsx");
    expect(tools).not.toContain('className="pad hint"');
    expect(tools).not.toContain("اضغط على أحد حقول الكتابة لاستعمال اللوحة");
  });

  it("الرئيسية RTL والمعادلات LTR معزولة", () => {
    const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
    expect(html).toContain('lang="ar" dir="rtl"');
    expect(html).toContain(`content="${EXAM_ID}"`);
    expect(html).toContain('name="exam-added-at" content="25-12-2026"');
    expect(html).toContain("<title>Grade 5 MathSa-Model-B-FRI2512</title>");
    expect(EXAM_TITLE).toBe("Grade 5 MathSa-Model-B-FRI2512");
    expect(read("index.css")).toMatch(/bdi\[dir="ltr"\]\s*\{[^}]*unicode-bidi:\s*isolate/s);
    expect(read("Tools.tsx")).toContain('dir="ltr"');
    expect(read("Tools.tsx")).toContain("<bdi>");
  });

  it("مفاتيح التخزين معزولة وكلمة مرور المعلم من الإعدادات", () => {
    for (const v of Object.values(STORAGE_KEYS))
      expect(v.startsWith(`${EXAM_ID}:`)).toBe(true);
    expect(STORAGE_KEYS.draft).not.toBe("draft");
    expect(STORAGE_KEYS.attempts).not.toBe("attempts");
    expect(TEACHER_PASSWORD).toBe("somer173");
    expect(read("App.tsx")).toContain("TEACHER_PASSWORD");
    expect(read("App.tsx")).not.toContain('"somer173"');
  });
});

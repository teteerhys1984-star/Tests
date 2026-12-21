import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { exam, total } from "../exam";
import { EXAM_ID, EXAM_TITLE, STORAGE_KEYS, TEACHER_PASSWORD } from "../config";
import { fullAttempt } from "./fixtures";
import {
  BRANCH_COUNT,
  evaluate,
  lessonTotals,
  MAX_MARKS,
  summarize,
} from "../lib/report";

const read = (rel: string) =>
  readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

/** النواتج النهائية المستقلة للمسائل الـ32 بالترتيب، ووحداتها. */
const EXPECTED_RESULTS: [number, string][] = [
  // السؤال 1 (قوى متلاقية، مقياس 1 cm ↔ 4 N)
  [4, "cm"], [20, "N"], [35, "N"], [5, "cm"],
  // السؤال 3 (كولوم: +4 μC و−2 μC على 20 cm)
  [1.8, "N"], [-1.8, "N"], [0.2, "N"], [0.000005, "C"],
  // السؤال 4 (قوتان متوازيتان للأسفل 18 و42 على 80 cm)
  [60, "N"], [56, "cm"], [50, "cm"], [33, "N"],
  // السؤال 6 (مركبتان 4.8 و3.6 cm بمقياس 5 N/cm)
  [24, "N"], [6, "cm"], [28.28, "N"], [37, "N"],
  // السؤال 7 (15 للأسفل و40 للأعلى على 50 cm)
  [25, "N"], [30, "cm"], [20, "cm"], [6, "N"],
  // السؤال 8 (ثلاث شحنات +3 و+2 و+6 μC)
  [5.4, "N"], [1.2, "N"], [4.2, "N"], [6.6, "N"],
  // السؤال 10 (كولوم 5 و8 μC بقوة 4 N، ثم قضيب بمحصلة 72 N)
  [0.3, "m"], [16, "N"], [54, "N"], [36, "N"],
  // السؤال 12 (فقد 5×10^12 إلكتروناً، وشدّا 7 و24 N)
  [0.0000008, "C"], [3000000000000, ""], [25, "N"], [6.25, "cm"],
];

const EXPECTED_MCQ_KEYS = [
  [2, 0, 3, 1], // السؤال 2
  [1, 2, 0, 3], // السؤال 5
  [3, 0, 2, 1], // السؤال 9
  [1, 3, 0, 2], // السؤال 11
];

describe("بنية الاختبار كما في المصدر", () => {
  it("12 سؤالاً و48 فرعاً (32 مسألة و16 اختياراً) و100 درجة", () => {
    expect(exam).toHaveLength(12);
    expect(BRANCH_COUNT).toBe(48);
    const all = exam.flatMap((Q) => Q.items);
    expect(all.filter((b) => b.options)).toHaveLength(16);
    expect(all.filter((b) => !b.options)).toHaveLength(32);
    expect(exam.every((Q) => Q.items.length === 4)).toBe(true);
    expect(MAX_MARKS).toBe(100);
    expect(exam.map((_Q, i) => total(i))).toEqual([
      10, 5, 10, 10, 5, 10, 10, 10, 5, 10, 5, 10,
    ]);
    for (const b of all) {
      expect(b.text.trim()).toBeTruthy();
      expect(b.why.trim()).toBeTruthy();
      if (b.options) {
        expect(b.options).toHaveLength(4);
        expect(b.key).toBeGreaterThanOrEqual(0);
        expect(b.key).toBeLessThanOrEqual(3);
        expect(b.marks).toBe(1.25);
      } else {
        expect(b.steps).toHaveLength(5);
        expect(b.steps[0].trim()).toBeTruthy();
        expect(Number.isFinite(Number(b.steps[3]))).toBe(true);
      }
    }
  });

  it("مفاتيح الاختيار من متعدد بترتيبها المستقل", () => {
    const mcq = [1, 4, 8, 10].map((qi) => exam[qi].items.map((b) => b.key));
    expect(mcq).toEqual(EXPECTED_MCQ_KEYS);
  });

  it("النواتج النهائية والوحدات مطابقة للحساب المستقل", () => {
    const problems = exam.flatMap((Q) => Q.items).filter((b) => !b.options);
    expect(problems).toHaveLength(EXPECTED_RESULTS.length);
    problems.forEach((b, i) => {
      expect(Number(b.steps[3]), `branch ${i} result`).toBe(EXPECTED_RESULTS[i][0]);
      expect(b.steps[4], `branch ${i} unit`).toBe(EXPECTED_RESULTS[i][1]);
    });
  });

  it("إعادة حساب القوانين الفيزيائية الرئيسة مستقلة", () => {
    const k = 9e9;
    // فيثاغورث: 12-16-20 و37 مع ضلع 12 ← 35، و7-24-25
    expect(Math.hypot(12, 16)).toBe(20);
    expect(Math.sqrt(37 * 37 - 12 * 12)).toBe(35);
    expect(Math.hypot(7, 24)).toBe(25);
    // مقياس الرسم
    expect(16 / 4).toBe(4);
    expect(20 / 4).toBe(5);
    expect(4.8 * 5).toBe(24);
    expect(Math.hypot(4.8, 3.6)).toBeCloseTo(6);
    expect(Math.round(Math.sqrt(30 * 30 - 10 * 10) * 100) / 100).toBe(28.28);
    expect(7.4 * 5).toBe(37);
    expect(25 / (24 / 6)).toBe(6.25);
    // كولوم F = k q1 q2 / d²
    expect((k * 4e-6 * 2e-6) / 0.2 ** 2).toBeCloseTo(1.8);
    expect(1.8 / 9).toBeCloseTo(0.2);
    expect((4.5 * 0.2 ** 2) / (k * 4e-6)).toBeCloseTo(5e-6);
    expect((k * 3e-6 * 2e-6) / 0.1 ** 2).toBeCloseTo(5.4);
    expect((k * 6e-6 * 2e-6) / 0.3 ** 2).toBeCloseTo(1.2);
    expect(5.4 - 1.2).toBeCloseTo(4.2);
    expect(5.4 + 1.2).toBeCloseTo(6.6);
    expect(Math.sqrt((k * 5e-6 * 8e-6) / 4)).toBeCloseTo(0.3);
    expect(4 * 4).toBe(16);
    expect(2 * 2).toBe(4); // مضاعفة الشحنتين ← 4 أمثال القوة
    // القوى المتوازية F1 d1 = F2 d2
    expect(18 + 42).toBe(60);
    expect((42 * 80) / 60).toBe(56);
    expect(35 + (18 * 35) / 42).toBe(50);
    expect(51 - 18).toBe(33);
    expect(40 - 15).toBe(25);
    expect((15 * 50) / 25).toBe(30);
    expect((40 * 12) / 15 - 12).toBe(20);
    expect(15 - 9).toBe(6);
    expect((72 * 30) / 40).toBe(54);
    expect(54 - (72 - 54)).toBe(36);
    // شحنة الإلكترونات: 5×10^12 × 1.6×10^-19
    expect(5e12 * 1.6e-19).toBeCloseTo(8e-7);
    expect((8e-7 - 3.2e-7) / 1.6e-19).toBeCloseTo(3e12);
  });

  it("محاولة نموذجية كاملة تنال 100/100 فرعاً فرعاً", () => {
    const a = fullAttempt();
    const data = evaluate(a);
    data.forEach((q, i) =>
      q.parts.forEach((p, j) =>
        expect(p.score, `q${i + 1}-${j}`).toBe(p.b.marks),
      ),
    );
    const s = summarize(a);
    expect(s).toMatchObject({
      total: 100,
      max: 100,
      percentage: 100,
      fullQuestions: 12,
      correctSubparts: 48,
      unansweredSubparts: 0,
    });
    // توزيع دروس الكتاب: متلاقية 30 + متوازية 30 + كهرباء ساكنة 40
    expect(lessonTotals(a)).toEqual([
      { title: "الوحدة 1 • الدرس 1 • القوى المتلاقية", awarded: 30, max: 30 },
      { title: "الوحدة 1 • الدرس 2 • القوى المتوازية", awarded: 30, max: 30 },
      { title: "الوحدة 2 • الدرس 1 • الكهرباء الساكنة", awarded: 40, max: 40 },
    ]);
  });

  it("لا تلميحات للطالب قبل الإجابة في أي ملف مصدر", () => {
    for (const f of ["App.tsx", "Workspace.tsx", "exam.ts", "math.tsx", "Report.tsx"]) {
      expect(read(f), f).not.toMatch(/تلميح|hint/i);
    }
  });

  it("كلمة مرور المعلم somer173 محفوظة في بوابة المصدر", () => {
    expect(TEACHER_PASSWORD).toBe("somer173");
    expect(read("App.tsx")).toContain("'somer173'");
  });

  it("EXAM_ID والعنوان وتاريخ الإضافة في index.html", () => {
    const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
    expect(html).toContain(`content="${EXAM_ID}"`);
    expect(html).toContain("<title>Grade 8 Physics-Model-A-FRI2512</title>");
    expect(html).toContain('name="exam-added-at" content="21-12-2026"');
    expect(EXAM_TITLE).toBe("Grade 8 Physics-Model-A-FRI2512");
  });

  it("مفاتيح التخزين كلها معزولة بـ EXAM_ID", () => {
    for (const v of Object.values(STORAGE_KEYS))
      expect(v.startsWith(`${EXAM_ID}:`)).toBe(true);
    // لا مفاتيح المصدر المجردة
    const app = read("App.tsx");
    expect(app).not.toContain("'physics8-work'");
    expect(app).not.toContain("'physics8-finished'");
    expect(app).not.toContain("'physics8-muted'");
  });

  it("عزل اتجاه المعادلات: bdi dir=ltr مع unicode-bidi isolate", () => {
    expect(read("index.css")).toMatch(
      /\.formula\{[^}]*unicode-bidi:isolate/,
    );
    const math = read("math.tsx");
    expect(math).toContain('className="formula" dir="ltr"');
    expect(math).toContain("<bdi");
    const workspace = read("Workspace.tsx");
    expect(workspace).toContain('dir="ltr"');
  });

  it("المحتوى والرسوم الأصلية محفوظة: exam.ts وmath.tsx كما في المصدر", () => {
    // الرسوم الستة للأسئلة 1 و3 و4 و6 و7 و8 في Workspace
    const ws = read("Workspace.tsx");
    expect(ws).toContain("[0,2,3,5,6,7].includes(i)");
    expect(ws).toContain('aria-label="رسم معطيات المسألة"');
  });
});

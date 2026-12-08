/**
 * اختبارات الأمانة للمصدر `5th-Arabic-new-U1-L1L2`:
 *  · بيانات المصدر لم تتغيّر (SHA-256 لكل ملف).
 *  · ملف src/data/questions.ts في الاختبار مطابق للمصدر حرفيًّا.
 *  · واجهة المصدر (index.css، main.tsx، vite.config.ts، index.html، art.tsx،
 *    ContactBar.tsx، sound.ts، grade.ts، utils/cn.ts، design-notes.md) منقولة كما هي.
 *  · الأرقام: 8 أسئلة رئيسية × 3 فروع = 24 فرعًا، المجموع 100 علامة.
 *  · ترتيب العرض ثابت ويطابق DISPLAY_ORDER في المصدر.
 *  · توزيع الدروس والمصادر والعلامات لا يُحسب مرتين.
 *  · لا حقول تلميح/إرشاد في المصدر (يُسمح فقط بالتوضيح بعد التسليم).
 */
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const examRoot = resolve(here, "..", "..");
const sourceRoot = resolve(examRoot, "..", "5th-Arabic-new-U1-L1L2");

import {
  BRANCH_LETTER,
  COVERAGE,
  DISPLAY_ORDER,
  QUESTIONS,
  SOURCE_MAP,
  TOTAL_MARKS,
  type Question,
} from "../data/questions";
import { gradeTest } from "../lib/grade";

/* ---------------- أدوات ---------------- */

function sha256(p: string): string {
  return createHash("sha256").update(readFileSync(p)).digest("hex");
}

function read(rel: string): string {
  return readFileSync(join(examRoot, rel), "utf8");
}

/** كل إجابات مثالية (تُستخدم في عدّ الفروع لا في فحص الصواب). */
function answerAll(): Record<string, any> {
  const answers: Record<string, any> = {};
  for (const id of DISPLAY_ORDER) {
    const q = QUESTIONS[id];
    const a: Record<string, any> = {};
    for (const b of q.branches) {
      if (b.kind === "irab") {
        for (const w of b.irabWords ?? []) a[w.word] = w.model;
      } else if (b.kind === "trueFalse") {
        a[b.key] = { verdict: b.isTrue ? "صحيح" : "خطأ", correction: b.correctCorrection };
      } else if (b.kind === "mcq") {
        a[b.key] = b.correct;
      } else if (b.kind === "fill") {
        a[b.key] = b.accept?.[0] ?? "";
      } else {
        a[b.key] = b.answer;
      }
    }
    answers[q.id] = a;
  }
  return answers;
}

/* ---------------- بيانات المصدر لم تتغيّر ---------------- */

describe("أمانة المصدر — بصمات SHA-256", () => {
  const shaFile = join(here, "fixtures", "SOURCE.sha256");
  it("ملف SOURCE.sha256 موجود ويغطي كل ملفات المصدر", () => {
    expect(existsSync(shaFile)).toBe(true);
    const lines = readFileSync(shaFile, "utf8")
      .trim()
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    expect(lines.length).toBeGreaterThanOrEqual(20);
    for (const line of lines) {
      const [sum, rel] = line.split(/\s+/, 2);
      const p = join(sourceRoot, rel);
      expect(existsSync(p), rel).toBe(true);
      expect(sha256(p), `تغيّر المصدر: ${rel}`).toBe(sum);
    }
  });

  it("نسخة الاختبار من questions.ts مطابقة للمصدر حرفيًّا", () => {
    expect(sha256(join(examRoot, "src", "data", "questions.ts"))).toBe(
      sha256(join(sourceRoot, "src", "data", "questions.ts"))
    );
    expect(sha256(join(here, "fixtures", "source-questions.ts"))).toBe(
      sha256(join(sourceRoot, "src", "data", "questions.ts"))
    );
  });
});

/* ---------------- واجهة المصدر منقولة كما هي ---------------- */

describe("أمانة المصدر — ملفات الواجهة منقولة كما هي", () => {
  const verbatim = [
    "src/index.css",
    "src/main.tsx",
    "src/vite-env.d.ts",
    "src/utils/cn.ts",
    "src/components/art.tsx",
    "src/components/ContactBar.tsx",
    "src/lib/sound.ts",
    "vite.config.ts",
  ];
  it("لا فرق بين النسخة المنشورة والمصدر", () => {
    for (const rel of verbatim) {
      const a = read(rel);
      const b = readFileSync(join(sourceRoot, rel), "utf8");
      expect(a, `تغيّرت نسخة المصدر: ${rel}`).toBe(b);
    }
  });

  it("منطق التصحيح (grade.ts) من المصدر حرفيًّا، والإضافات مُلحقة في نهايته فقط", () => {
    const sourceGrade = readFileSync(join(here, "fixtures", "source-grade.ts"), "utf8");
    const current = read("src/lib/grade.ts");
    expect(current.startsWith(sourceGrade)).toBe(true);
    // الإضافات المُلحقة لا تغيّر دوالّ المصدر
    expect(current).toContain("export function gradeTest(");
    expect(current).toContain("export function branchStatus(");
    expect(current).toContain("export function summarize(");
    expect(current).toContain("export function lessonTotals(");
  });

  it("الأصول الثابتة منسوخة بالبايتات نفسها", () => {
    for (const rel of ["src/assets/hero-fish.jpg", "src/assets/cert-flower.jpg"]) {
      expect(sha256(join(examRoot, rel))).toBe(sha256(join(sourceRoot, rel)));
    }
  });

  it("design-notes.md موجود في المصدر ويذكر كلمة المرور وعدد الأسئلة", () => {
    const notes = readFileSync(join(sourceRoot, "src", "design-notes.md"), "utf8");
    expect(notes).toContain("somer173");
    expect(notes).toContain("8 mixed questions");
    expect(notes).toContain("TXT report");
  });

  it("index.html مصدره عربي RTL وبه خطوط Google ووسم exam-added-at", () => {
    const html = read("index.html");
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("fonts.googleapis.com");
    expect(html).toContain('name="exam-id"');
    expect(html).toContain('name="exam-added-at" content="08-12-2026"');
    expect(html).toContain("Grade 5 Arabic U1L1&amp;L2");
  });
});

/* ---------------- الأرقام والتوزيع ---------------- */

describe("أرقام الاختبار وتوزيعه", () => {
  it("8 أسئلة رئيسية لكلٍّ منها 3 فروع = 24 فرعًا", () => {
    expect(DISPLAY_ORDER).toHaveLength(8);
    expect(QUESTIONS).toBeDefined();
    expect(Object.keys(QUESTIONS)).toHaveLength(8);
    for (const id of DISPLAY_ORDER) {
      expect(QUESTIONS[id].branches).toHaveLength(3);
    }
    expect(COVERAGE.branchCount).toBe(24);
  });

  it("المجموع الكلي 100 علامة (لا يُفترض 100 من العدم)", () => {
    expect(TOTAL_MARKS).toBe(100);
    const sum = Object.values(QUESTIONS).reduce((s, q) => s + q.marks, 0);
    expect(sum).toBe(100);
    // كل سؤال = مجموع فروعه
    for (const q of Object.values(QUESTIONS)) {
      expect(q.branches.reduce((s, b) => s + b.marks, 0)).toBe(q.marks);
    }
  });

  it("ترتيب العرض ثابت ويطابق المصدر", () => {
    expect(DISPLAY_ORDER).toEqual([
      "q-type",
      "q-hamza-fix",
      "q-irab-1",
      "q-classify",
      "q-masdar",
      "q-irab-2",
      "q-hamza-fill",
      "q-sentence-rules",
    ]);
    expect(SOURCE_MAP.map((m) => m.id)).toEqual(DISPLAY_ORDER);
    expect(SOURCE_MAP.map((m) => m.position)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("علامات كل سؤال/فرع كما في المصدر", () => {
    const expectMarks: Record<string, number[]> = {
      "q-type": [4, 4, 4],
      "q-hamza-fix": [4, 4, 4],
      "q-irab-1": [5, 5, 5],
      "q-classify": [3, 3, 3],
      "q-masdar": [4, 4, 4],
      "q-irab-2": [6, 4, 6],
      "q-hamza-fill": [4, 4, 4],
      "q-sentence-rules": [4, 4, 4],
    };
    for (const [id, marks] of Object.entries(expectMarks)) {
      expect(QUESTIONS[id].marks).toBe(marks.reduce((a, b) => a + b, 0));
      expect(QUESTIONS[id].branches.map((b) => b.marks)).toEqual(marks);
    }
  });

  it("توزيع الدروس: 5 أسئلة من الدرس الأول و3 من الثاني، بلا احتساب مزدوج", () => {
    const l1 = DISPLAY_ORDER.filter((id) =>
      QUESTIONS[id].source.lesson.includes("الأول")
    );
    const l2 = DISPLAY_ORDER.filter((id) =>
      QUESTIONS[id].source.lesson.includes("الثاني")
    );
    expect(l1).toHaveLength(5);
    expect(l2).toHaveLength(3);
    expect(l1.length + l2.length).toBe(DISPLAY_ORDER.length);
    expect(COVERAGE.fromLesson1).toBe(5);
    expect(COVERAGE.fromLesson2).toBe(3);
    const marks1 = l1.reduce((s, id) => s + QUESTIONS[id].marks, 0);
    const marks2 = l2.reduce((s, id) => s + QUESTIONS[id].marks, 0);
    expect(marks1 + marks2).toBe(100);
    expect(marks1).toBe(64); // 12+15+9+16+12
    expect(marks2).toBe(36); // 12+12+12
  });

  it("كل فرع مربوط بحرف أ/ب/ج مرة واحدة لكل سؤال", () => {
    for (const q of Object.values(QUESTIONS)) {
      expect(q.branches.map((b) => BRANCH_LETTER[b.key])).toEqual(["أ", "ب", "ج"]);
      expect(q.branches.map((b) => b.key)).toEqual(["a", "b", "c"]);
    }
  });

  it("كل سؤال له توضيح بعد التسليم ومصدر واضح", () => {
    for (const q of Object.values(QUESTIONS)) {
      expect(q.explanation.trim().length).toBeGreaterThan(10);
      expect(q.source.lesson).toMatch(/الدرس/);
      expect(q.source.section.length).toBeGreaterThan(3);
    }
  });

  it("لا حقول تلميح/إرشاد في المصدر (يُسمح بالتوضيح فقط)", () => {
    const raw = readFileSync(
      join(sourceRoot, "src", "data", "questions.ts"),
      "utf8"
    );
    for (const bad of ["hint", "tip", "تلميح", "إرشاد", "help"]) {
      expect(raw.toLowerCase()).not.toContain(bad.toLowerCase());
    }
  });

  it("gradeTest مع كل الإجابات يسجّل 100/100 و24 فرعًا صحيحًا", () => {
    const qs = DISPLAY_ORDER.map((id) => QUESTIONS[id]);
    const r = gradeTest(qs, answerAll());
    expect(r.total).toBe(100);
    expect(r.marks).toBe(100);
    expect(r.percent).toBe(100);
    expect(r.totalBranches).toBe(24);
    expect(r.correctBranches).toBe(24);
    expect(r.wrongBranches).toBe(0);
    expect(r.skippedBranches).toBe(0);
    expect(r.perQuestion).toHaveLength(8);
  });

  it("gradeTest بلا إجابات يعطي صفرًا و24 فرعًا غير مجاب", () => {
    const qs = DISPLAY_ORDER.map((id) => QUESTIONS[id]);
    const r = gradeTest(qs, {});
    expect(r.total).toBe(0);
    expect(r.correctBranches).toBe(0);
    expect(r.skippedBranches).toBe(24);
    expect(r.skippedQuestions).toBe(8);
  });

  it("ترتيب العرض هو ترتيب gradeTest المعروض (لا إزاحة للفهارس)", () => {
    const qs: Question[] = DISPLAY_ORDER.map((id) => QUESTIONS[id]);
    const r = gradeTest(qs, answerAll());
    expect(r.perQuestion.map((x) => x.id)).toEqual(DISPLAY_ORDER);
  });
});

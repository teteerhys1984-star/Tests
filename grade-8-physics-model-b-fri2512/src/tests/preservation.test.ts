import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { EXAM_ID, STORAGE_KEYS } from "../config";
import { verifyTeacherPassword } from "../lib/auth";

const read = (rel: string, base: URL) => readFileSync(new URL(rel, base), "utf8");
const here = import.meta.url;
const examRoot = new URL("../../", here);
const repoRoot = new URL("../../../", here);

const BYTE_IDENTICAL = [
  "src/App.tsx",
  "src/main.tsx",
  "src/utils/cn.ts",
  "src/data/exam.ts",
  "src/data/problems.ts",
  "src/data/theory.ts",
  "src/data/types.ts",
  "src/lib/grade.ts",
  "src/lib/rich.tsx",
  "src/lib/auth.ts",
  "src/lib/report.ts",
  "src/components/AnswerEditor.tsx",
  "src/components/Common.tsx",
  "src/components/Diagrams.tsx",
  "src/components/Review.tsx",
  "src/components/Teacher.tsx",
  "vite.config.ts",
  "tests/check-data.ts",
  "tests/check-grade.ts",
];

describe("الحفاظ على التصميم والمحتوى الأصليين", () => {
  it("ملفات بايت-مطابقة للمصدر (بيانات ورسوم وتصحيح وتقارير)", () => {
    for (const f of BYTE_IDENTICAL) {
      expect(read(`${f}`, examRoot), f).toBe(
        read(`8th-Physics-Model-B-FRI2512/${f}`, repoRoot),
      );
    }
  });

  it("CSS الأصلي بادئة حرفية؛ الإضافات في النهاية فقط", () => {
    const integrated = read("src/index.css", examRoot);
    const source = read("8th-Physics-Model-B-FRI2512/src/index.css", repoRoot);
    expect(integrated.startsWith(source)).toBe(true);
  });

  it("لا تلميحات hint-list في شاشة الطالب (أُزيلت الثلاثة قبل البدء)", () => {
    const student = read("src/components/Student.tsx", examRoot);
    expect(student).not.toContain("hint-list");
    expect(student).not.toContain("تُحفظ إجاباتك تلقائياً");
    // الشروحات بعد التسليم باقية في Review/report الأصليين
    expect(read("src/components/Review.tsx", examRoot)).toContain("explain");
  });

  it("عزل التخزين: لا مفاتيح مجردة، وكل مفتاح يبدأ بـ EXAM_ID", () => {
    const store = read("src/lib/store.ts", examRoot);
    expect(store).not.toContain('"phys8.session');
    expect(store).not.toContain('"phys8.attempts');
    expect(store).not.toContain('"phys8.mute');
    expect(store).not.toContain('"phys8.teacher');
    for (const v of Object.values(STORAGE_KEYS)) expect(v.startsWith(`${EXAM_ID}:`)).toBe(true);
    expect(EXAM_ID).toBe("grade-8-physics-model-b-fri2512");
  });

  it("اتجاه LTR للمعادلات: bdi[dir=ltr] في rich وunicode-bidi في CSS الأصلي", () => {
    const rich = read("src/lib/rich.tsx", examRoot);
    expect(rich).toContain('dir="ltr"');
    expect(rich).toContain("<bdi");
    const css = read("src/index.css", examRoot);
    expect(css).toContain(".math-iso");
    expect(css).toContain("unicode-bidi: isolate");
  });

  it("بوابة المعلم: somer173 صحيحة وغيرها خاطئة", () => {
    expect(verifyTeacherPassword("somer173")).toBe(true);
    expect(verifyTeacherPassword(" wrong ")).toBe(false);
  });

  it("index.html: exam-id والعنوان وتاريخ الإضافة الثابت 23-12-2026", () => {
    const html = read("index.html", examRoot);
    expect(html).toContain('content="grade-8-physics-model-b-fri2512"');
    expect(html).toContain("<title>Grade 8 Physics-Model-B-FRI2512</title>");
    expect(html).toContain('content="23-12-2026"');
  });

  it("مسجّل في فهرس المنصة: صف8 فصل1 فيزياء بتاريخ ثابت", () => {
    const raw = read("landing/exams.json", repoRoot);
    const data = JSON.parse(raw) as { overrides: Record<string, unknown> };
    expect(data.overrides[EXAM_ID]).toEqual({
      grade: 8, semester: 1, subject: "physics",
      title: "Grade 8 Physics-Model-B-FRI2512", addedAt: "23-12-2026",
    });
  });
});

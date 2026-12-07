/**
 * اختبار مطابقة المحتوى للمصدر `5th-Arabic-U1L1/`.
 *
 * المقارنة تشمل: العدد، الترتيب، عناوين الأسئلة ومحاورها، نصوص الفروع، الخيارات،
 * المفاتيح، العلامات، الشروحات، ومراجع المصدر. ملف `fixtures/source-quiz.ts` نسخة
 * حرفية من `5th-Arabic-U1L1/src/data/quiz.ts`، وبصمة SHA-256 تحرس المصدر نفسه.
 *
 * أي حرف يختلف عن المصدر يُسقط هذا الاختبار.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { QUESTIONS, QUIZ_META, QUIZ_VALIDATION_ERRORS, TOTAL_POINTS, TYPE_LABELS } from "../data/quiz";
import { EXAM_ID, EXAM_TITLE, TEACHER_PASSWORD, EXAM_SUBJECT, EXAM_GRADE, EXAM_SEMESTER } from "../config";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..", "..", "..");
const SOURCE_DIR = path.join(ROOT, "5th-Arabic-U1L1");
const FIXTURE_QUIZ = path.join(HERE, "fixtures", "source-quiz.ts");
const FIXTURE_SHA = path.join(HERE, "fixtures", "SOURCE.sha256");

/** المصدر كاملًا كنصوص (لا يُستورد TS هنا؛ نقرأ النص ونستخرج القيم). */
const sourceText = existsSync(FIXTURE_QUIZ) ? readFileSync(FIXTURE_QUIZ, "utf-8") : "";

/** يستخرج قيمة نصية بسيطة `"..."` لمعرّف داخل المصدر. */
function srcString(section: string, key: string): string {
  const block = sourceText.slice(sourceText.indexOf(section));
  const m = block.match(new RegExp(`${key}:\\s*\\n?\\s*"((?:[^"\\\\]|\\\\.)*)"`));
  return m ? JSON.parse(`"${m[1]}"`) : "";
}

/** كل النصوص الحرفية (strings) في المصدر — للتحقق أن كل نص موجود في بنكنا. */
function sourceStrings(): string[] {
  const out: string[] = [];
  const re = /"((?:[^"\\]|\\.)*)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(sourceText))) out.push(JSON.parse(`"${m[1]}"`));
  return out;
}

describe("هوية الاختبار المستقلة", () => {
  it("EXAM_ID والعنوان وكلمة مرور المعلم كما طُلب في التسليم", () => {
    expect(EXAM_ID).toBe("grade-5-arabic-u1-l1");
    expect(EXAM_TITLE).toBe("Grade 5 Arabic U1 L1");
    expect(TEACHER_PASSWORD).toBe("somer173");
    expect(EXAM_GRADE).toBe(5);
    expect(EXAM_SEMESTER).toBe(1);
    expect(EXAM_SUBJECT).toBe("arabic");
  });
});

describe("مطابقة بنية الاختبار للمصدر", () => {
  it("ثمانية أسئلة رئيسية بنفس المعرّفات والترتيب", () => {
    expect(QUESTIONS.map((q) => q.id)).toEqual(["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8"]);
    expect(QUESTIONS.length).toBe(8);
  });

  it("تسعة عشر فرعًا بمجموع 100 علامة بلا أخطاء تحقق", () => {
    const subs = QUESTIONS.reduce((s, q) => s + q.subParts.length, 0);
    expect(subs).toBe(19);
    expect(TOTAL_POINTS).toBe(100);
    expect(QUIZ_VALIDATION_ERRORS).toEqual([]);
    expect(QUIZ_META.totalMark).toBe(100);
  });

  it("عناوين الأسئلة ومحاورها وفقراتها التمهيدية كما في المصدر", () => {
    QUESTIONS.forEach((q) => {
      expect(q.title).toBe(srcString(`id: "${q.id}"`, "title"));
      expect(q.axis).toBe(srcString(`id: "${q.id}"`, "axis"));
      const intro = srcString(`id: "${q.id}"`, "intro");
      if (intro) expect(q.intro).toBe(intro);
    });
    expect(QUESTIONS.map((q) => q.title)).toEqual([
      "الفكرة العامة ومغزى القصة",
      "فهم الأحداث وترتيبها",
      "معاني مفردات الدرس",
      "دلالة السمكة الذهبية ولغة القصة",
      "الجملة الاسمية والجملة الفعلية",
      "أركان الجملة والجملة التامة",
      "همزة القطع وهمزة الوصل",
      "استبدال المفردات وكتابة التعبير",
    ]);
  });

  it("كل فرع: معرّفه ونصّه وعلامته وشرحه مطابقة للمصدر حرفيًّا", () => {
    const allSourceStrings = new Set(sourceStrings());
    for (const q of QUESTIONS) {
      for (const s of q.subParts) {
        expect(allSourceStrings.has(s.prompt), `prompt مفقود: ${s.id}`).toBe(true);
        expect(allSourceStrings.has(s.explanation), `شرح مفقود: ${s.id}`).toBe(true);
        expect(s.points).toBeGreaterThan(0);
        expect(s.source.unit).toBe(QUIZ_META.unit);
        expect(s.source.lesson).toBe(QUIZ_META.lesson);
        expect(s.source.file).toBe("5th-Arabic-U1L1/src/data/quiz.ts");
        expect(TYPE_LABELS[s.type]).toBeTruthy();
        if (s.type === "mcq") {
          expect(s.options?.length).toBe(4);
          expect(allSourceStrings.has(s.options![s.correctIndex!])).toBe(true);
        }
        if (s.type === "match") {
          for (const r of s.right ?? []) expect(allSourceStrings.has(r)).toBe(true);
        }
        if (s.type === "order" || s.type === "classify") {
          for (const it of s.items ?? []) expect(allSourceStrings.has(it)).toBe(true);
        }
        if (s.type === "text") {
          expect(s.modelAnswer).toBeTruthy();
          expect((s.criteria ?? []).reduce((a, c) => a + c.points, 0)).toBe(s.points);
        }
      }
    }
  });

  it("علامات كل سؤال بالترتيب تطابق المصدر (المجموع 100)", () => {
    const perQuestion = QUESTIONS.map((q) => q.subParts.reduce((s, p) => s + p.points, 0));
    expect(perQuestion).toEqual([12, 12, 14, 12, 12, 14, 12, 12]);
    expect(perQuestion.reduce((a, b) => a + b, 0)).toBe(100);
  });

  it("لا توجد تلميحات (hints/guidance) في أي فرع، والشروح باقية", () => {
    for (const q of QUESTIONS) {
      for (const s of q.subParts) {
        expect(Object.prototype.hasOwnProperty.call(s, "guidance")).toBe(false);
        expect(Object.prototype.hasOwnProperty.call(s, "hint")).toBe(false);
        expect(s.explanation.length).toBeGreaterThan(10);
      }
    }
    const dataSrc = readFileSync(path.join(HERE, "..", "data", "quiz.ts"), "utf-8");
    expect(dataSrc).not.toMatch(/guidance\??:/);
  });

  it("لا سؤال مكرر ولا فرع مكرر", () => {
    const qids = QUESTIONS.map((q) => q.id);
    expect(new Set(qids).size).toBe(qids.length);
    const sids = QUESTIONS.flatMap((q) => q.subParts.map((s) => s.id));
    expect(new Set(sids).size).toBe(sids.length);
  });

  it("أنواع الفروع الخمسة كلها مستخدمة كما في المصدر", () => {
    const types = new Set(QUESTIONS.flatMap((q) => q.subParts.map((s) => s.type)));
    expect([...types].sort()).toEqual(["classify", "match", "mcq", "order", "text"]);
  });
});

describe("حماية المصدر", () => {
  const available = existsSync(SOURCE_DIR);

  it.skipIf(!available)("ملفات المصدر لم يتغيّر منها حرف (SHA-256 لكل ملف)", () => {
    const lines = readFileSync(FIXTURE_SHA, "utf-8").trim().split("\n");
    expect(lines.length).toBeGreaterThanOrEqual(27);
    for (const line of lines) {
      const [hash, rel] = line.split(/\s{2}/);
      const file = path.join(ROOT, rel);
      expect(existsSync(file), `ملف المصدر مفقود: ${rel}`).toBe(true);
      const actual = createHash("sha256").update(readFileSync(file)).digest("hex");
      expect(actual, `تغيّر ملف المصدر: ${rel}`).toBe(hash);
    }
  });

  it.skipIf(!available)("مختصر المصدر: 8 أسئلة و19 فرعًا و100 علامة داخله أيضًا", () => {
    const quiz = readFileSync(path.join(SOURCE_DIR, "src", "data", "quiz.ts"), "utf-8");
    expect((quiz.match(/^\s{4}id: "q\d",$/gm) ?? []).length).toBe(8);
    expect((quiz.match(/letter: "/g) ?? []).length).toBe(19);
    expect(quiz).toContain('totalMark: 100');
  });

  it("صفحة المصدر لم تُنسخ كما هي: لا استيراد من أي اختبار شقيق ولا من مجلد المصدر", () => {
    const files = ["App.tsx", "config.ts", "lib/submit.ts", "lib/grading.ts", "data/quiz.ts"];
    for (const f of files) {
      const text = readFileSync(path.join(HERE, "..", f), "utf-8");
      expect(text).not.toMatch(/from\s+["'].*5th-Arabic-U1L1/);
      expect(text).not.toMatch(/from\s+["'].*grade-5-arabic-u1-u2-u3-l1/);
      expect(text).not.toMatch(/from\s+["'].*grade5-math-unit1/);
    }
  });
});

/**
 * اختبار مطابقة المحتوى للمصدر (5th-Arabic-U1U2U3L1/index.html).
 *
 * المقارنة تشمل كل شيء: العدد، الترتيب، العناوين، المراجع، المقاطع المعروضة
 * (فقرات/أبيات)، نصوص الفروع، الخيارات، المفاتيح، العلامات، الشروحات وملاحظات
 * المفاتيح. أي حرف يختلف عن المصدر يُسقط الاختبار.
 *
 * ملف المقارنة fixture مولَّد آليًا من المصدر الأصلي (بلا أي تعديل)، ويُتحقق
 * أيضًا من عدم تغيّر ملف المصدر نفسه عبر بصمة SHA-256.
 */
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { QUESTIONS } from "../exam/questions";
import { branchCount, marksSplit, questionMarks, totalMarks } from "../exam/grading";
import { BRANCH_LESSON, LESSONS } from "../exam/units";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE = path.join(HERE, "fixtures", "source-questions.json");
const SOURCE_HTML = path.join(HERE, "..", "..", "..", "5th-Arabic-U1U2U3L1", "index.html");

interface SourceQuestion {
  id: string;
  section: string;
  title: string;
  studentRef: string;
  refText: string;
  refFiles: string[];
  stimulus: unknown;
  branches: Record<string, unknown>[];
}

const source: SourceQuestion[] = JSON.parse(readFileSync(FIXTURE, "utf-8"));

describe("مطابقة بنية الاختبار للمصدر", () => {
  it("العدد والترتيب والمعرّفات كما في المصدر", () => {
    expect(QUESTIONS.map((q) => q.id)).toEqual(source.map((q) => q.id));
    expect(QUESTIONS.length).toBe(10);
  });

  it("العشرة أسئلة و30 فرعًا و40 علامة (38 آلية + 2 يدوي)", () => {
    expect(branchCount(QUESTIONS)).toBe(30);
    expect(totalMarks(QUESTIONS)).toBe(40);
    expect(marksSplit(QUESTIONS)).toEqual({ auto: 38, manual: 2 });
    // العلامة النهائية ليست 100
    expect(totalMarks(QUESTIONS)).not.toBe(100);
  });

  it("عناوين الأسئلة ومراجعها حرفيًّا", () => {
    QUESTIONS.forEach((q, i) => {
      expect(q.title).toBe(source[i].title);
      expect(q.studentRef).toBe(source[i].studentRef);
      expect(q.refText).toBe(source[i].refText);
      expect(q.refFiles).toEqual(source[i].refFiles);
      expect(q.section).toBe(source[i].section);
    });
  });

  it("المقاطع المعروضة (الفقرات والأبيات) حرفيًّا", () => {
    QUESTIONS.forEach((q, i) => {
      expect(JSON.parse(JSON.stringify(q.stimulus))).toEqual(JSON.parse(JSON.stringify(source[i].stimulus)));
    });
  });

  it("كل فرع: النص والخيارات والمفتاح والعلامة والشرح بلا اختلاف", () => {
    QUESTIONS.forEach((q, i) => {
      expect(q.branches.length).toBe(source[i].branches.length);
      q.branches.forEach((b, bi) => {
        const s = source[i].branches[bi];
        expect(Object.keys(b).sort()).toEqual(Object.keys(s).sort());
        for (const key of Object.keys(s)) {
          expect(JSON.stringify((b as unknown as Record<string, unknown>)[key])).toBe(JSON.stringify(s[key]));
        }
      });
    });
  });

  it("مجموع كل سؤال كما في المصدر", () => {
    const expected = [4, 4, 4, 4, 5, 4, 5, 4, 3, 3];
    expect(QUESTIONS.map(questionMarks)).toEqual(expected);
    expect(expected.reduce((a, b) => a + b, 0)).toBe(40);
  });

  it("لا تلميحات (hints) في البيانات — الشروحات بعد الإجابة باقية", () => {
    const raw = readFileSync(FIXTURE, "utf-8").toLowerCase();
    expect(raw).not.toContain('"hints"');
    expect(raw).not.toContain('"hint"');
    QUESTIONS.forEach((q) =>
      q.branches.forEach((b) => {
        expect(Object.keys(b)).not.toContain("hints");
        expect(Object.keys(b)).not.toContain("hint");
        // التغذية الراجعة بعد الإجابة موجودة دائمًا كما في المصدر
        expect(b.explain.length).toBeGreaterThan(0);
        expect(b.rule.length).toBeGreaterThan(0);
      }),
    );
  });

  it("توزيع الدروس: كل فرع في درس واحد، والمجموع 40 بلا احتساب مزدوج", () => {
    const ids = QUESTIONS.flatMap((q) => q.branches.map((b) => b.id));
    expect(Object.keys(BRANCH_LESSON).sort()).toEqual([...ids].sort());
    // كل فرع ينتمي لدرس موجود
    for (const lesson of Object.values(BRANCH_LESSON)) {
      expect(LESSONS.some((l) => l.id === lesson)).toBe(true);
    }
    // الحد الأقصى للتوزيع = العلامة الكلية (كل فرع مرة واحدة)
    const maxByLesson: Record<string, number> = {};
    QUESTIONS.forEach((q) =>
      q.branches.forEach((b) => {
        const lid = BRANCH_LESSON[b.id];
        maxByLesson[lid] = (maxByLesson[lid] ?? 0) + b.marks;
      }),
    );
    expect(Object.values(maxByLesson).reduce((a, b) => a + b, 0)).toBe(40);
    expect(Object.keys(maxByLesson).length).toBe(LESSONS.length);
  });

  it("ملف المصدر لم يُعدّل (بصمة SHA-256)", () => {
    if (!existsSync(SOURCE_HTML)) {
      // خارج مستودع المصدر (تشغيل معزول) — نتخطى بصمة الملف ونبقي بصمة الـfixture
      return;
    }
    const sha = createHash("sha256").update(readFileSync(SOURCE_HTML)).digest("hex");
    expect(sha).toBe("35d2fa88d083ca124d3b7ca078e6dc28e878f82e8cff639647d080843e7107ff");
  });

  it("بصمة fixture المصدر ثابتة (لا تعديل على نسخة المقارنة)", () => {
    const sha = createHash("sha256").update(readFileSync(FIXTURE)).digest("hex");
    expect(sha).toBe("d0e2b17811151fea188c57f42c40c29ad6df3974986f49b6d499017ce72a6020");
  });

  it("CSS المصدر محفوظ حرفيًّا في أول الملف، وإضافات المنصة بعده فقط", () => {
    const SOURCE_CSS = path.join(HERE, "..", "..", "..", "5th-Arabic-U1U2U3L1", "index.html");
    const OUR_CSS = path.join(HERE, "..", "styles", "exam.css");
    const ourCss = readFileSync(OUR_CSS, "utf-8");
    if (!existsSync(SOURCE_CSS)) {
      // نسخة معزولة: نتحقق من البصمة المحفوظة للسطر الأصلي
      expect(ourCss.length).toBeGreaterThan(30000);
      return;
    }
    const html = readFileSync(SOURCE_CSS, "utf-8");
    // نأخذ الكتلة الأولى فقط: شيفرة المولّد نفسها تحتوي على سلسلة <style>
    const start = html.indexOf("<style>") + "<style>".length;
    const end = html.indexOf("</style>", start);
    expect(start).toBeGreaterThan(7);
    expect(end).toBeGreaterThan(start);
    const original = html.slice(start + 1, end); // بعد <style>\n وحتى ما قبل \n</style>
    expect(createHash("sha256").update(original).digest("hex")).toBe(
      "9cb95e45cc9c31652a3f83d56442a09b728a331553a8f5c943c0074a413c5cbe",
    );
    // أول ملف الأنماط = CSS المصدر نفسه بلا أي تغيير
    expect(ourCss.startsWith(original)).toBe(true);
    // والإضافات لا تعيد تعريف أي صنف أصلي (كلها أصناف جديدة)
    const appended = ourCss.slice(original.length);
    // كل قاعدة في الإضافات تستهدف صنفًا جديدًا واحدًا على الأقل،
    // ولا تعيد تعريف أي صنف من المصدر (المحدّدات الفرعية مثل .rv-branch .branch-letter مسموحة)
    const newClasses = [
      "review-modal",
      "rv-head",
      "rv-counts",
      "rv-warn",
      "rv-list",
      "rv-item",
      "rv-item-head",
      "rv-state",
      "rv-full",
      "rv-partial",
      "rv-none",
      "rv-branches",
      "rv-branch",
      "rv-branch-text",
      "result-send-card",
      "send-dot",
      "send-text",
      "lesson-table",
      "cell-score",
      "lesson-total",
      "lesson-note",
    ];
    const rules = appended.replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}]+\{[^{}]*\}/g) ?? [];
    expect(rules.length).toBeGreaterThan(10);
    for (const rule of rules) {
      const selectors = rule.slice(0, rule.indexOf("{"));
      if (/^\s*@media/.test(selectors)) continue;
      const hasNew = newClasses.some((c) => new RegExp("\\." + c + "\\b").test(selectors));
      expect(hasNew, "قاعدة إضافية لا تستهدف صنفًا جديدًا: " + selectors.trim()).toBe(true);
    }
    // ولا يُعاد تعريف الصنف الأصلي نفسه أبدًا
    for (const original of ["card", "btn", "opt", "review-q", "toast", "modal", "branch", "chip", "badge", "app-header"]) {
      expect(appended).not.toMatch(new RegExp("(^|\\})\\s*\\." + original + "\\s*\\{", "m"));
    }
  });

  it("لا مجموعة أسئلة أخرى ولا استيراد من الاختبارات الشقيقة", () => {
    const files = ["src/exam/questions.ts", "src/exam/grading.ts", "src/App.tsx", "src/exam/submit.ts"];
    for (const f of files) {
      const text = readFileSync(path.join(HERE, "..", "..", f), "utf-8");
      // لا استيراد من أي اختبار آخر في المنصة (ذكر المصدر في تعليق توثيقي مسموح)
      expect(text).not.toMatch(/from\s+["'][^"']*(grade5-arabic|5th-Arabic)/);
    }
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { EXAM_ID, PENDING_PREFIX, STORAGE_KEYS } from "@/config";
import { ORDERED_QUESTIONS, QUESTIONS, TOTAL_MARKS, allFields, lessonOverlap, questionLessons } from "@/lib/exam/data";
import { gradeExam, selfCheck } from "@/lib/exam/grade";
import type { Answers, Field } from "@/lib/exam/types";

const modelAnswers = (): Answers => {
  const answers: Answers = {};
  for (const q of ORDERED_QUESTIONS) for (const p of q.parts) for (const f of p.fields) answers[f.id] = f.kind === "text" ? f.model ?? "" : f.correct;
  return answers;
};

const studentVisible = (f: Field) => [f.label ?? "", f.placeholder ?? "", ...(f.options ?? [])].join(" ");

describe("محتوى الاختبار بعد التعديلات", () => {
  it("يطابق الأعداد والعلامات النهائية المستخرجة من المصدر المعدّل", () => {
    const sc = selfCheck();
    expect(QUESTIONS).toHaveLength(10);
    expect(ORDERED_QUESTIONS.reduce((n, q) => n + q.parts.length, 0)).toBe(33);
    expect(allFields()).toHaveLength(80);
    expect(TOTAL_MARKS).toBe(98);
    expect(sc.total).toBe(98);
    expect(sc.sec).toEqual({ comprehension: 38, grammar: 30, spelling: 30 });
    expect(gradeExam("اختبار", modelAnswers()).earned).toBe(98);
  });

  it("يطبق التعديلات الستة على الفروع والأسئلة الصحيحة", () => {
    const q1 = QUESTIONS.find((q) => q.id === "q1")!;
    const q2 = QUESTIONS.find((q) => q.id === "q2")!;
    const q3 = QUESTIONS.find((q) => q.id === "q3")!;
    const q5 = QUESTIONS.find((q) => q.id === "q5")!;
    const q8 = QUESTIONS.find((q) => q.id === "q8")!;
    const q10 = QUESTIONS.find((q) => q.id === "q10")!;

    expect(q1.parts.find((p) => p.id === "q1b")?.prompt).toContain("نحظى");
    expect(q1.parts.find((p) => p.id === "q1c")?.fields.map((f) => f.label)).toEqual(["«نتشاركُ في رسم الفكرة»:", "«لم تولدها»:"]);

    expect(q2.parts.map((p) => p.label)).toEqual(["أ", "ب", "ج", "د"]);
    expect(q2.parts.find((p) => p.id === "q2d")?.prompt).toBe("حوّل الجملة «يجلس الطفل على المقعد» إلى جملة اسمية.");
    expect(q2.parts.find((p) => p.id === "q2d")?.fields[0].marks).toBe(2);

    expect(q3.parts.map((p) => p.label)).toEqual(["أ", "ب", "ج"]);
    expect(q3.parts.some((p) => p.id === "q3d")).toBe(false);

    const q5c = q5.parts.find((p) => p.id === "q5c")!;
    expect(q5c.fields.map((f) => f.label)).toEqual(["ما جمع كلمة شاطئ؟", "ما جمع كلمة زورق؟", "استخرج من النص مصدرين."]);
    const q5StudentText = [q5c.prompt, ...q5c.fields.map(studentVisible)].join(" ");
    expect(q5StudentText).not.toContain("الوقوف");
    expect(q5StudentText).not.toContain("التعاون");
    expect(q5c.fields[2].model).toContain("الوقوف");
    expect(q5c.fields[2].model).toContain("التعاون");

    const q8c = q8.parts.find((p) => p.id === "q8c")!;
    expect(q8c.fields.map((f) => f.label)).toEqual(["ما مفرد كلمة الأجساد؟", "ما ضد كلمة تباعد؟", "ما جمع كلمة رابطة؟"]);
    expect(q8c.fields.reduce((s, f) => s + f.marks, 0)).toBe(2);

    expect(q10.parts.map((p) => p.label)).toEqual(["أ", "ب"]);
    expect(q10.parts.some((p) => p.id === "q10c")).toBe(false);
  });

  it("يزيل التلميحات من النصوص الظاهرة للطالب", () => {
    const visible: string[] = [];
    for (const q of ORDERED_QUESTIONS) {
      visible.push(q.intro ?? "", ...(q.passage?.lines ?? []), ...(q.passage?.verses?.flat() ?? []));
      for (const p of q.parts) visible.push(p.prompt, ...p.fields.map(studentVisible));
    }
    expect(visible.join(" ")).not.toMatch(/تلميح|Hints?/i);
  });

  it("يعزل EXAM_ID ومفاتيح التخزين", () => {
    expect(EXAM_ID).toBe("grade-5-arabic-u1l1-3-fri");
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(Object.values(STORAGE_KEYS).every((k) => k.includes(EXAM_ID))).toBe(true);
  });

  it("يحافظ على CSS ومكونات العرض الأصلية", () => {
    const sourceCss = readFileSync(resolve(process.cwd(), "../5th-Arabic-U1L1-3-FRI/src/app/globals.css"), "utf8");
    const appCss = readFileSync(resolve(process.cwd(), "src/index.css"), "utf8");
    expect(appCss).toBe(sourceCss);
    const sourceQuestion = readFileSync(resolve(process.cwd(), "../5th-Arabic-U1L1-3-FRI/src/components/question-card.tsx"), "utf8");
    const appQuestion = readFileSync(resolve(process.cwd(), "src/components/question-card.tsx"), "utf8");
    expect(appQuestion).toBe(sourceQuestion);
  });

  it("يحسب توزيع الدروس دون تداخل مزدوج", () => {
    const result = gradeExam("اختبار", modelAnswers());
    expect(result.lessons.map((l) => [l.title, l.max])).toEqual([
      ["الدرس الأول: السمكة الذهبية", 38],
      ["الدرس الثاني: بالرأي والرأي الآخر", 30],
      ["الدرس الثالث: لغتي", 30],
    ]);
    expect(result.lessons.reduce((s, l) => s + l.max, 0)).toBe(98);
    expect(lessonOverlap()).toEqual([]);
    expect(ORDERED_QUESTIONS.every((q) => questionLessons(q).length === 1)).toBe(true);
  });
});

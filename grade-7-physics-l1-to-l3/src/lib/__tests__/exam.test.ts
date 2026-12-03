import { describe, expect, it } from "vitest";
import { EXAM_TITLE, LESSONS, QUESTIONS, TOTAL_MARKS } from "../../data/exam";
import type { AnswerSpec, LessonId } from "../types";

describe("بنية الاختبار المنهجية", () => {
  it("عشرة أسئلة رئيسية بالضبط", () => {
    expect(QUESTIONS).toHaveLength(10);
    expect(QUESTIONS.map((q) => q.index)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("المجموع 100 درجة", () => {
    expect(QUESTIONS.reduce((s, q) => s + q.marks, 0)).toBe(TOTAL_MARKS);
    expect(TOTAL_MARKS).toBe(100);
    for (const q of QUESTIONS) {
      expect(q.subs.reduce((s, sub) => s + sub.marks, 0)).toBe(q.marks);
    }
  });

  it("عدد الأجزاء المتاحة للإجابة بين 25 و35", () => {
    const count = QUESTIONS.reduce((s, q) => s + q.subs.length, 0);
    expect(count).toBeGreaterThanOrEqual(25);
    expect(count).toBeLessThanOrEqual(35);
  });

  it("كل الدروس الثلاثة مغطّاة بوزن متوازن، والدرس الأول لا يهيمن", () => {
    const byLesson = (id: LessonId) => QUESTIONS.filter((q) => q.lesson === id);
    expect(byLesson(1).length).toBeGreaterThanOrEqual(3);
    expect(byLesson(2).length).toBeGreaterThanOrEqual(3);
    expect(byLesson(3).length).toBeGreaterThanOrEqual(3);

    const marksOf = (id: LessonId) => byLesson(id).reduce((s, q) => s + q.marks, 0);
    expect(marksOf(1) + marksOf(2) + marksOf(3)).toBe(100);
    // الدرس الأول مغطّى جيدًا لكنه لا يتجاوز 45% من الدرجة
    expect(marksOf(1)).toBeLessThanOrEqual(45);
    expect(marksOf(2)).toBeGreaterThanOrEqual(25);
    expect(marksOf(3)).toBeGreaterThanOrEqual(25);
  });

  it("الأسئلة مختلطة: لا يتتالى سؤالان من الدرس نفسه", () => {
    for (let i = 1; i < QUESTIONS.length; i += 1) {
      expect(QUESTIONS[i].lesson).not.toBe(QUESTIONS[i - 1].lesson);
    }
  });

  it("تنوّع أنواع الأجزاء", () => {
    const kinds = new Set(QUESTIONS.flatMap((q) => q.subs.map((s) => s.kind)));
    for (const k of ["mcq", "multi", "match", "number", "text", "tfc"] as const) {
      expect(kinds.has(k)).toBe(true);
    }
  });

  it("مرجع منهجي لكل سؤال وكل جزء", () => {
    for (const q of QUESTIONS) {
      expect([1, 2, 3]).toContain(q.lesson);
      expect(q.pages.trim().length).toBeGreaterThan(0);
      expect(LESSONS[q.lesson].title).toBe(q.lessonTitle);
      for (const sub of q.subs) {
        expect(sub.lesson).toBe(q.lesson);
        expect(sub.pages.trim().length).toBeGreaterThan(0);
        expect(sub.solution.length).toBeGreaterThan(0);
        expect(sub.explanation.trim().length).toBeGreaterThan(10);
        expect(sub.marks).toBeGreaterThan(0);
        expect(sub.prompt.trim().length).toBeGreaterThan(5);
      }
    }
  });

  it("سلامة مواصفات الإجابات (بلا خيارات خارج النطاق)", () => {
    const check = (subId: string, spec: AnswerSpec) => {
      const sub = QUESTIONS.flatMap((q) => q.subs).find((s) => s.id === subId);
      expect(sub).toBeDefined();
      if (!sub) return;
      switch (spec.type) {
        case "mcq":
          expect(spec.correct).toBeGreaterThanOrEqual(0);
          expect(spec.correct).toBeLessThan(sub.options?.length ?? 0);
          break;
        case "multi":
          expect(spec.correct.length).toBeGreaterThan(0);
          for (const i of spec.correct) expect(i).toBeLessThan(sub.choices?.length ?? 0);
          break;
        case "match": {
          const ids = (sub.items ?? []).map((i) => i.id);
          const pool = (sub.matchPool ?? []).map((o) => o.id);
          expect(Object.keys(spec.correct).sort()).toEqual([...ids].sort());
          for (const v of Object.values(spec.correct)) expect(pool).toContain(v);
          break;
        }
        case "tfc":
          if (!spec.correct) expect(spec.correction.length).toBeGreaterThan(0);
          break;
        case "text":
          expect(spec.accept.length).toBeGreaterThan(0);
          break;
        case "calc":
          expect(spec.fields.length).toBeGreaterThanOrEqual(2);
          break;
        default:
          break;
      }
    };
    for (const q of QUESTIONS) for (const sub of q.subs) check(sub.id, sub.answer);
  });

  it("لا محتوى خارج الدروس الثلاثة (بلا آلات أو ضغط أو ذرّة)", () => {
    const forbidden = [
      "الآلات البسيطة",
      "البكرة",
      "المستحيل",
      "الضغط في",
      "كثافة",
      "الذرة",
      "الصوت",
      "المحاليل",
    ];
    const text = JSON.stringify(QUESTIONS);
    for (const word of forbidden) expect(text.includes(word)).toBe(false);
    // مراجع الصفحات ضمن نطاق الدروس الثلاثة فقط
    for (const q of QUESTIONS) {
      for (const page of q.pages.match(/\d+/g) ?? []) {
        const n = Number(page);
        expect(n).toBeGreaterThanOrEqual(3);
        expect(n).toBeLessThanOrEqual(38);
      }
    }
  });

  it("العنوان الحيادي المطلوب", () => {
    expect(EXAM_TITLE).toBe("اختبار الفيزياء – الصف السابع");
  });
});

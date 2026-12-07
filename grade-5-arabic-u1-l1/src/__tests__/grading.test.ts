/**
 * اختبارات محرك التصحيح — بلا واجهة ولا شبكة.
 * تتحقق من: التصحيح الكامل 100/100، المحاولة الفارغة 0/100، العلامات الجزئية
 * لكل نوع (توصيل/ترتيب/تصنيف/إجابة كتابية)، والتطبيع العربي، والتوزيع على المحاور.
 */
import { describe, expect, it } from "vitest";
import { QUESTIONS, TOTAL_POINTS, type SubPart } from "../data/quiz";
import {
  axisTotals,
  correctAnswerText,
  defaultAnswer,
  describeAnswer,
  gradeAttempt,
  gradeLabel,
  hasNominalSentence,
  hasVerbalSentence,
  isSubAnswered,
  questionAwarded,
  summarize,
  type Answers,
} from "../lib/grading";

function perfect(): { answers: Answers; touched: Record<string, boolean> } {
  const answers: Answers = {};
  const touched: Record<string, boolean> = {};
  for (const q of QUESTIONS) {
    for (const s of q.subParts) {
      touched[s.id] = true;
      switch (s.type) {
        case "mcq":
          answers[s.id] = s.correctIndex!;
          break;
        case "match":
          answers[s.id] = [...s.pairs!];
          break;
        case "order":
          answers[s.id] = [...s.correctOrder!];
          break;
        case "classify":
          answers[s.id] = [...s.correctCategory!];
          break;
        case "text":
          answers[s.id] = s.modelAnswer!;
          break;
      }
    }
  }
  return { answers, touched };
}

const findSub = (id: string): SubPart =>
  QUESTIONS.flatMap((q) => q.subParts).find((s) => s.id === id)!;

describe("المحاولة الكاملة", () => {
  it("الإجابة النموذجية لكل فرع تعطي 100/100 و19 فرعًا صحيحًا", () => {
    const { answers, touched } = perfect();
    const r = gradeAttempt(answers, touched);
    expect(r.total).toBe(100);
    expect(r.max).toBe(100);
    expect(r.percent).toBe(100);
    expect(r.counts).toEqual({ full: 19, partial: 0, wrong: 0, empty: 0 });
    expect(Object.values(r.subs).every((s) => s.status === "full")).toBe(true);
  });

  it("توزيع المحاور يجمع 100 بلا احتساب مزدوج", () => {
    const { answers, touched } = perfect();
    const totals = axisTotals(gradeAttempt(answers, touched));
    expect(totals.reduce((a, t) => a + t.max, 0)).toBe(100);
    // المحاور كما وردت في المصدر بالترتيب؛ «القواعد» تجمع السؤالين 5 و6 (14+12)
    expect(totals.map((t) => t.axis)).toEqual([
      "الفهم القرائي",
      "تسلسل الأحداث",
      "المفردات",
      "التحليل والاستنتاج",
      "القواعد",
      "الإملاء",
      "التعبير الكتابي",
    ]);
    expect(totals.map((t) => t.max)).toEqual([12, 12, 14, 12, 26, 12, 12]);
    expect(totals.every((t) => t.awarded === t.max)).toBe(true);
  });

  it("علامة كل سؤال بالترتيب [12,12,14,12,12,14,12,12]", () => {
    const { answers, touched } = perfect();
    const r = gradeAttempt(answers, touched);
    expect(QUESTIONS.map((_, i) => questionAwarded(r, i))).toEqual([12, 12, 14, 12, 12, 14, 12, 12]);
  });
});

describe("المحاولة الفارغة", () => {
  it("صفر من 100 وكل الفروع غير مجابة", () => {
    const r = gradeAttempt({}, {});
    expect(r.total).toBe(0);
    expect(r.counts.empty).toBe(19);
    expect(r.percent).toBe(0);
  });

  it("defaultAnswer يغطي الأنواع كلها ويعطي حالة «غير مجابة»", () => {
    for (const q of QUESTIONS) {
      for (const s of q.subParts) {
        const d = defaultAnswer(s);
        expect(isSubAnswered(s, d, {})).toBe(false);
      }
    }
  });
});

describe("العلامات الجزئية", () => {
  it("التوصيل: 3 أزواج صحيحة من 5 = 6/10", () => {
    const s = findSub("q3a");
    const answers: Answers = { q3a: [3, 1, 0, -1, -1] };
    const r = gradeAttempt(answers, {});
    expect(r.subs.q3a.awarded).toBe(6);
    expect(r.subs.q3a.status).toBe("partial");
    expect(s.points).toBe(10);
  });

  it("الترتيب: موضعان صحيحان من 4 = 4/8", () => {
    const answers: Answers = { q2a: [1, 3, 2, 0] };
    const r = gradeAttempt(answers, { q2a: true });
    expect(r.subs.q2a.awarded).toBe(4);
    expect(r.subs.q2a.status).toBe("partial");
  });

  it("التصنيف: 3 من 5 صحيحة = 6/10", () => {
    const answers: Answers = { q5a: [0, 1, 0, 0, 1] };
    const r = gradeAttempt(answers, {});
    expect(r.subs.q5a.awarded).toBe(6);
    expect(r.subs.q5a.status).toBe("partial");
  });

  it("اختيار من متعدد: خيار خاطئ = صفر", () => {
    const answers: Answers = { q1a: 2 };
    const r = gradeAttempt(answers, {});
    expect(r.subs.q1a.awarded).toBe(0);
    expect(r.subs.q1a.status).toBe("wrong");
  });
});

describe("الإجابة الكتابية بمعايير التصحيح", () => {
  it("q8a: كلمة «وفير» مقبولة، وغيابها صفر", () => {
    const good = gradeAttempt({ q8a: "عاد الصيادون بصيدٍ وفيرٍ." }, {});
    expect(good.subs.q8a.awarded).toBe(4);
    const bad = gradeAttempt({ q8a: "عاد الصيادون بصيد كبير جدا" }, {});
    expect(bad.subs.q8a.awarded).toBe(0);
    expect(bad.subs.q8a.status).toBe("wrong");
  });

  it("q8a: التطبيع العربي يقبل «وافر» و«غزير» مع اختلاف الهمزات والتشكيل", () => {
    const alt = gradeAttempt({ q8a: "رجع الصيادون إلي بيوتهم بصيد وافر" }, {});
    expect(alt.subs.q8a.awarded).toBe(4);
    const alt2 = gradeAttempt({ q8a: "عادوا بصيدٍ غزيرٍ" }, {});
    expect(alt2.subs.q8a.awarded).toBe(4);
  });

  it("q8b: المعايير الثلاثة (موضوع + اسمية + فعلية) = 8/8", () => {
    const full = gradeAttempt(
      { q8b: "التعاونُ قوةٌ عظيمة. تعاونَ الصيادون على صنع المركب فنجحوا." },
      {}
    );
    expect(full.subs.q8b.awarded).toBe(8);
    expect(full.subs.q8b.criteriaReport?.every((c) => c.ok)).toBe(true);
  });

  it("q8b: جملة اسمية فقط = 5/8 (5 معايير من 8 لا تُمنح)", () => {
    const partial = gradeAttempt({ q8b: "التعاون جميل جدا" }, {});
    expect(partial.subs.q8b.awarded).toBe(5);
    expect(partial.subs.q8b.status).toBe("partial");
    const flags = partial.subs.q8b.criteriaReport!.map((c) => c.ok);
    expect(flags).toEqual([true, true, false]);
  });

  it("قارئ الجمل: «التعاونُ طريقُ النجاحِ» اسمية و«صنعَ الصيادون» فعلية", () => {
    expect(hasNominalSentence("التعاونُ طريقُ النجاحِ")).toBe(true);
    expect(hasVerbalSentence("التعاونُ طريقُ النجاحِ")).toBe(false);
    expect(hasVerbalSentence("صنعَ الصيادونَ مركباً")).toBe(true);
    expect(hasNominalSentence("صنعَ الصيادونَ مركباً")).toBe(false);
  });
});

describe("التصحيح اليدوي وملخص الإرسال", () => {
  it("يمكن للمعلم رفع علامة فرع كتابي دون تجاوز سقف الفرع", () => {
    const r = gradeAttempt({ q8b: "التعاون جميل" }, {}, { q8b: 7 });
    expect(r.subs.q8b.awarded).toBe(7);
    expect(r.subs.q8b.status).toBe("partial");
    const clamped = gradeAttempt({ q8b: "التعاون جميل" }, {}, { q8b: 50 });
    expect(clamped.subs.q8b.awarded).toBe(8);
  });

  it("summary يحسب الأسئلة الكاملة والجزئية والفروع", () => {
    const { answers, touched } = perfect();
    const sum = summarize(gradeAttempt(answers, touched));
    expect(sum.total).toBe(100);
    expect(sum.max).toBe(TOTAL_POINTS);
    expect(sum.percentage).toBe(100);
    expect(sum.fullQuestions).toBe(8);
    expect(sum.correctSubparts).toBe(19);
    expect(sum.gradeLabel).toBe("ممتاز");
  });

  it("gradeLabel بحدود grade5-math-unit1 نفسها", () => {
    expect(gradeLabel(100)).toBe("ممتاز");
    expect(gradeLabel(95)).toBe("ممتاز");
    expect(gradeLabel(94)).toBe("جيد جداً");
    expect(gradeLabel(75)).toBe("جيد");
    expect(gradeLabel(60)).toBe("مقبول");
    expect(gradeLabel(59)).toBe("ضعيف");
  });

  it("نص الإجابة الصحيحة ونص إجابة الطالب يطابقان البيانات", () => {
    expect(correctAnswerText(findSub("q1a"))).toContain("الأحلام لا تتحقق بالتمني وحده");
    expect(describeAnswer(findSub("q1a"), 1, {})).toContain("صياد فقير");
    expect(describeAnswer(findSub("q1a"), null, {})).toBe("—");
  });
});

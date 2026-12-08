/**
 * اختبارات التصحيح — دوالّ المصدر نفسها (grade.ts منقولة حرفيًّا) مع إضافات
 * عقد المنصة (branchStatus / summarize / lessonTotals / gradeLabel).
 * تُبنى الإجابات النموذجية من بيانات الأسئلة نفسها (لا نصوص مكتوبة يدويًّا)،
 * فالهدف فحص منطق العلامات لا إعادة كتابة المحتوى.
 */
import { describe, expect, it } from "vitest";
import { DISPLAY_ORDER, QUESTIONS, TOTAL_MARKS, type Branch } from "../data/questions";
import {
  STATUS_AR,
  branchStatus,
  gradeBranch,
  gradeLabel,
  gradeQuestion,
  gradeTest,
  isAnswered,
  isBranchAnswered,
  lessonTotals,
  summarize,
  type TestResult,
} from "../lib/grade";

const qs = DISPLAY_ORDER.map((id) => QUESTIONS[id]);

/** إجابة نموذجية كاملة لكل فرع، مأخوذة من بيانات المصدر. */
export function perfectAnswers(): Record<string, any> {
  const answers: Record<string, any> = {};
  for (const q of qs) {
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

/** إجابة خاطئة لكل فرع (حرف/قيمة لا تطابق الصحيح). */
function wrongAnswers(): Record<string, any> {
  const answers: Record<string, any> = {};
  for (const q of qs) {
    const a: Record<string, any> = {};
    for (const b of q.branches) {
      if (b.kind === "irab") {
        for (const w of b.irabWords ?? []) a[w.word] = "لاشيء";
      } else if (b.kind === "trueFalse") {
        a[b.key] = { verdict: b.isTrue ? "خطأ" : "صحيح", correction: "Z" };
      } else if (b.kind === "mcq") {
        const others = (b.choices ?? []).map((c) => c.key).filter((k) => k !== b.correct);
        a[b.key] = others[0] ?? b.correct;
      } else {
        a[b.key] = "جواب غير صحيح أبدًا";
      }
    }
    answers[q.id] = a;
  }
  return answers;
}

/* ---------------- الفروع ---------------- */

describe("تصحيح الفروع", () => {
  it("كل فرع بنوعه يُصحَّح بمنطق المصدر", () => {
    const kinds = new Set(qs.flatMap((q) => q.branches.map((b) => b.kind)));
    expect([...kinds].sort()).toEqual(
      ["classify", "fill", "irab", "mcq", "sentenceType", "trueFalse"].sort()
    );
  });

  it("mcq: علامة كاملة للصحيح وصفر لغيره", () => {
    const b: Branch = qs.flatMap((q) => q.branches).find((x) => x.kind === "mcq")!;
    expect(gradeBranch(b, { [b.key]: b.correct }).earned).toBe(b.marks);
    const wrong = (b.choices ?? []).map((c) => c.key).find((k) => k !== b.correct)!;
    const r = gradeBranch(b, { [b.key]: wrong });
    expect(r.earned).toBe(0);
    expect(r.correct).toBe(false);
  });

  it("fill: تقبل accept[] وتوحيد الحروف، وصفر للفارغ", () => {
    const b: Branch = qs.flatMap((q) => q.branches).find((x) => x.kind === "fill")!;
    expect(gradeBranch(b, { [b.key]: b.accept![0] }).earned).toBe(b.marks);
    // بديل مقبول إن وُجد
    if (b.accept!.length > 1) {
      expect(gradeBranch(b, { [b.key]: b.accept![1] }).earned).toBe(b.marks);
    }
    expect(gradeBranch(b, { [b.key]: "   " }).earned).toBe(0);
  });

  it("sentenceType وclassify: مطابقة نص الإجابة النموذجية حرفيًّا", () => {
    for (const kind of ["sentenceType", "classify"] as const) {
      const b = qs.flatMap((q) => q.branches).find((x) => x.kind === kind)!;
      expect(gradeBranch(b, { [b.key]: b.answer }).earned).toBe(b.marks);
      expect(gradeBranch(b, { [b.key]: `${b.answer}x` }).earned).toBe(0);
    }
  });

  it("irab: كل فرع إعراب يحوي كلمة واحدة أو كلمتين، وعلامتهما مجموع علامة الفرع", () => {
    const irab = qs.flatMap((q) => q.branches).filter((x) => x.kind === "irab");
    expect(irab).toHaveLength(6);
    expect(irab.every((b) => (b.irabWords ?? []).length >= 1)).toBe(true);
    for (const b of irab) {
      const r = gradeBranch(b, perfectAnswersForBranch(b));
      expect(r.words).toHaveLength(b.irabWords!.length);
      expect(r.words!.reduce((s, w) => s + w.marks, 0)).toBeCloseTo(b.marks, 6);
      expect(r.earned).toBe(b.marks);
      expect(r.correct).toBe(true);
    }
  });

  it("irab: فرع بكلمة واحدة — عدم الإجابة يعطي صفرًا", () => {
    const b = qs
      .flatMap((q) => q.branches)
      .find((x) => x.kind === "irab" && (x.irabWords ?? []).length === 1)!;
    expect(gradeBranch(b, {}).earned).toBe(0);
    expect(gradeBranch(b, perfectAnswersForBranch(b)).earned).toBe(b.marks);
  });

  it("irab: فرع بكلمتين — كلمة صحيحة والثانية ناقصة تمنح علامة جزئية", () => {
    const b = qs
      .flatMap((q) => q.branches)
      .find((x) => x.kind === "irab" && (x.irabWords ?? []).length === 2)!;
    const [w0, w1] = b.irabWords!;
    const half = { [w0.word]: w0.model, [w1.word]: "" };
    const r = gradeBranch(b, half);
    expect(r.earned).toBeGreaterThan(0);
    expect(r.earned).toBeLessThan(b.marks);
    expect(r.correct).toBe(false);
    expect(r.words!.filter((w) => w.correct)).toHaveLength(1);
  });

  it("irab: لا تُحتسب الوظيفة النحوية دون تسميتها (المجموعة الأولى)", () => {
    const b = qs.flatMap((q) => q.branches).find((x) => x.kind === "irab")!;
    const w = b.irabWords![0];
    // نجيب بمجموعة ثانوية فقط
    const secondary = w.groups[1]?.[0] ?? w.groups[0][0];
    const r = gradeBranch(b, { [w.word]: secondary, ...otherWordsPerfect(b, w.word) });
    const wr = r.words!.find((x) => x.word === w.word)!;
    expect(wr.earned).toBe(0);
    expect(wr.correct).toBe(false);
  });

  it("trueFalse: حكم + تصحيح بعلامتين منفصلتين", () => {
    const b = qs.flatMap((q) => q.branches).find((x) => x.kind === "trueFalse")!;
    const good = { verdict: b.isTrue ? "صحيح" : "خطأ", correction: b.correctCorrection };
    const r = gradeBranch(b, { [b.key]: good });
    expect(r.earned).toBe(b.marks);
    // حكم صحيح وتصحيح خاطئ → علامة الحكم فقط (إجابة جزئية)
    const badC = gradeBranch(b, { [b.key]: { ...good, correction: "Z" } });
    expect(badC.earned).toBe(b.verdictMarks ?? 0);
    expect(badC.correct).toBe(false);
    // حكم خاطئ مع تصحيح صحيح → علامة التصحيح فقط
    const badV = gradeBranch(b, {
      [b.key]: { verdict: b.isTrue ? "خطأ" : "صحيح", correction: b.correctCorrection },
    });
    expect(badV.earned).toBe(b.correctionMarks ?? 0);
    // حكم خاطئ وتصحيح خاطئ → صفر
    const badBoth = gradeBranch(b, {
      [b.key]: { verdict: b.isTrue ? "خطأ" : "صحيح", correction: "Z" },
    });
    expect(badBoth.earned).toBe(0);
  });

  it("isBranchAnswered لا يكشف الصواب — فقط وجود إجابة", () => {
    const b = qs.flatMap((q) => q.branches).find((x) => x.kind === "mcq")!;
    expect(isBranchAnswered(b, { [b.key]: b.correct })).toBe(true);
    expect(isBranchAnswered(b, { [b.key]: "Z" })).toBe(true);
    expect(isBranchAnswered(b, { [b.key]: "" })).toBe(false);
    expect(isBranchAnswered(b, null)).toBe(false);
  });

  it("isAnswered يتطلب كل الفروع الثلاثة", () => {
    const q = qs[0];
    const all = perfectAnswers()[q.id];
    expect(isAnswered(q, all)).toBe(true);
    const partial = { ...all };
    delete partial[q.branches[2].key];
    expect(isAnswered(q, partial)).toBe(false);
  });
});

/* ---------------- الأسئلة والاختبار ---------------- */

describe("تصحيح السؤال والاختبار", () => {
  it("علامة السؤال = مجموع فروعه دائمًا", () => {
    const answers = perfectAnswers();
    for (const q of qs) {
      const r = gradeQuestion(q, answers[q.id]);
      expect(r.marks).toBe(q.marks);
      expect(r.branches.reduce((s, b) => s + b.earned, 0)).toBeCloseTo(r.earned, 6);
    }
  });

  it("الإجابات النموذجية تعطي 100/100", () => {
    const r = gradeTest(qs, perfectAnswers());
    expect(r.total).toBe(TOTAL_MARKS);
    expect(r.percent).toBe(100);
    expect(r.correctBranches).toBe(r.totalBranches);
    expect(r.wrongBranches).toBe(0);
    expect(r.skippedBranches).toBe(0);
  });

  it("الإجابات الخاطئة تعطي صفرًا و24 خاطئًا لا «غير مجاب»", () => {
    const r = gradeTest(qs, wrongAnswers());
    expect(r.total).toBe(0);
    expect(r.wrongBranches).toBe(24);
    expect(r.skippedBranches).toBe(0);
    expect(r.correctBranches).toBe(0);
  });

  it("فرع واحد ناقص لا يحسب إجابة السؤال صحيحة", () => {
    const answers = perfectAnswers();
    const q = qs[0];
    const a = { ...answers[q.id] };
    if (q.branches[0].kind === "irab") delete a[q.branches[0].irabWords![0].word];
    else delete a[q.branches[0].key];
    answers[q.id] = a;
    const r = gradeTest(qs, answers);
    expect(r.skippedQuestions).toBe(1);
    expect(r.skippedBranches).toBe(1);
    expect(r.perQuestion[0].answered).toBe(false);
    expect(r.total).toBeLessThan(100);
  });

  it("إجابة جزئية لا تُحسب صحيحة كاملة ولا خاطئة (مثل المصدر)", () => {
    // فرع إعراب بكلمتين: نجعل الأولى خاطئة والثانية صحيحة
    const b = qs
      .flatMap((q) => q.branches)
      .find((x) => x.kind === "irab" && (x.irabWords ?? []).length === 2)!;
    const q = qs.find((x) => x.branches.includes(b))!;
    const answers = perfectAnswers();
    const a = { ...answers[q.id] };
    a[b.irabWords![0].word] = "لاشيء";
    answers[q.id] = a;
    const r = gradeTest(qs, answers);
    const br = r.perQuestion
      .find((x) => x.id === q.id)!
      .branches.find((x) => x.key === b.key)!;
    expect(br.earned).toBeGreaterThan(0);
    expect(br.earned).toBeLessThan(br.marks);
    expect(br.correct).toBe(false);
    expect(branchStatus(br)).toBe("partial");
  });
});

/* ---------------- إضافات المنصة ---------------- */

describe("إضافات المنصة: الحالة والملخّص والتوزيع", () => {
  it("STATUS_AR تسميات مُعربية واضحة", () => {
    expect(STATUS_AR.full).toBe("إجابة صحيحة");
    expect(STATUS_AR.partial).toBe("إجابة صحيحة جزئياً");
    expect(STATUS_AR.wrong).toBe("إجابة خاطئة");
    expect(STATUS_AR.empty).toBe("لم يُجب");
  });

  it("branchStatus يصنّف الحالات الأربع", () => {
    const b = qs.flatMap((q) => q.branches).find((x) => x.kind === "mcq")!;
    const full = gradeBranch(b, { [b.key]: b.correct });
    expect(branchStatus(full)).toBe("full");
    const wrong = gradeBranch(b, { [b.key]: "Z" });
    expect(branchStatus(wrong)).toBe("wrong");
    const empty = gradeBranch(b, {});
    expect(branchStatus(empty)).toBe("empty");

    const tf = qs.flatMap((q) => q.branches).find((x) => x.kind === "trueFalse")!;
    const good = { verdict: tf.isTrue ? "صحيح" : "خطأ", correction: "Z" };
    expect(branchStatus(gradeBranch(tf, { [tf.key]: good }))).toBe("partial");

    const ib = qs
      .flatMap((q) => q.branches)
      .find((x) => x.kind === "irab" && (x.irabWords ?? []).length === 2)!;
    const half: Record<string, string> = {};
    for (const [i, w] of ib.irabWords!.entries()) half[w.word] = i === 0 ? w.model : "لاشيء";
    expect(branchStatus(gradeBranch(ib, half))).toBe("partial");
  });

  it("summarize يطابق أرقام صفحة النتيجة", () => {
    const r = gradeTest(qs, perfectAnswers());
    const s = summarize(r);
    expect(s.total).toBe(100);
    expect(s.max).toBe(100);
    expect(s.percentage).toBe(100);
    expect(s.gradeLabel).toBe("ممتاز");
    expect(s.fullQuestions).toBe(8);
    expect(s.partialQuestions).toBe(0);
    expect(s.wrongQuestions).toBe(0);
    expect(s.correctSubparts).toBe(24);
    expect(s.partialSubparts).toBe(0);
    expect(s.wrongSubparts).toBe(0);
    expect(s.unansweredSubparts).toBe(0);
  });

  it("summarize مع إجابات فارغة يحصي غير المجاب", () => {
    const s = summarize(gradeTest(qs, {}));
    expect(s.total).toBe(0);
    expect(s.unansweredSubparts).toBe(24);
    expect(s.wrongSubparts).toBe(0);
    expect(s.wrongQuestions).toBe(8);
  });

  it("lessonTotals يجمع 100 دون احتساب مزدوج وبترتيب الظهور", () => {
    const r = gradeTest(qs, perfectAnswers());
    const t = lessonTotals(r, qs);
    expect(t.reduce((s, x) => s + x.max, 0)).toBe(100);
    expect(t.reduce((s, x) => s + x.awarded, 0)).toBe(100);
    expect(t).toHaveLength(2);
    expect(t.map((x) => x.max)).toEqual([64, 36]);
  });

  it("lessonTotals يطابق توزيع العلامات على الدروس في التقرير", () => {
    const r = gradeTest(qs, perfectAnswers());
    const t = lessonTotals(r, qs);
    expect(t.map((x) => x.title)).toEqual([
      "الدرس الأول: السمكة الذهبية",
      "الدرس الثاني: بالرأي والرأي الآخر",
    ]);
  });

  it("gradeLabel حدود 95/85/75/60", () => {
    expect(gradeLabel(100)).toBe("ممتاز");
    expect(gradeLabel(95)).toBe("ممتاز");
    expect(gradeLabel(94.9)).toBe("جيد جداً");
    expect(gradeLabel(85)).toBe("جيد جداً");
    expect(gradeLabel(84.9)).toBe("جيد");
    expect(gradeLabel(75)).toBe("جيد");
    expect(gradeLabel(74.9)).toBe("مقبول");
    expect(gradeLabel(60)).toBe("مقبول");
    expect(gradeLabel(59.9)).toBe("ضعيف");
  });
});

/* ---------------- مساعدات ---------------- */

function perfectAnswersForBranch(b: Branch): Record<string, string> {
  const a: Record<string, string> = {};
  for (const w of b.irabWords ?? []) a[w.word] = w.model;
  return a;
}

function otherWordsPerfect(b: Branch, skip: string): Record<string, string> {
  const a: Record<string, string> = {};
  for (const w of b.irabWords ?? []) {
    if (w.word !== skip) a[w.word] = w.model;
  }
  return a;
}

/* مرجع صريح كي لا يحذف الملف أي استيراد بسبب شجرة الشاشات */
export type { TestResult };

import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import App from "@/App";
import { DISPLAY_ORDER, QUESTIONS, totalMarks } from "@/data/questions";
import { VALIDATION, VALIDATION_PASSED } from "@/data/validate";
import { gradeExam, type AnswerMap } from "@/lib/scoring";
import { buildReport } from "@/lib/report";

beforeAll(() => {
  window.scrollTo = (() => {}) as typeof window.scrollTo;
  Element.prototype.scrollIntoView = (() => {}) as typeof Element.prototype.scrollIntoView;
  window.print = (() => {}) as typeof window.print;
});

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});

function correctAnswers(): AnswerMap {
  const a: AnswerMap = {};
  for (const q of QUESTIONS) {
    for (const b of q.branches) {
      if (b.kind === "mcq") a[b.id] = b.answer;
      else if (b.kind === "tf") a[b.id] = { j: b.answer, c: b.correction };
      else if (b.kind === "number") a[b.id] = String(b.answer);
      else if (b.kind === "numbers") a[b.id] = b.fields.map((f) => String(f.answer));
      else if (b.kind === "short") a[b.id] = b.answerText;
      else if (b.kind === "formula") a[b.id] = b.blanks.map((x) => String(x));
      else if (b.kind === "match") a[b.id] = b.items.map((i) => i.answer);
    }
  }
  return a;
}

/* ================================================================== */
/* 1) بنك الأسئلة والتحقق الآلي                                       */
/* ================================================================== */

describe("بنك الأسئلة", () => {
  it("عشرة أسئلة رئيسية وثلاثون فرعاً ومجموع 100 علامة", () => {
    expect(QUESTIONS).toHaveLength(10);
    expect(QUESTIONS.reduce((s, q) => s + q.branches.length, 0)).toBe(30);
    expect(totalMarks()).toBe(100);
  });

  it("لا يحتوي أي سؤال على أقل من فرعين (تفرّع حقيقي)", () => {
    expect(QUESTIONS.every((q) => q.branches.length >= 3)).toBe(true);
  });

  it("التغطية: ثلاثة أسئلة مفردة لكل درس وسؤال مدمج واحد", () => {
    const single = (l: number) => QUESTIONS.filter((q) => new Set(q.branches.map((b) => b.lesson)).size === 1 && q.branches[0].lesson === l);
    expect(single(1).length).toBeGreaterThanOrEqual(3);
    expect(single(2).length).toBeGreaterThanOrEqual(3);
    expect(single(3).length).toBeGreaterThanOrEqual(3);
    const mixed = QUESTIONS.filter((q) => new Set(q.branches.map((b) => b.lesson)).size > 1);
    expect(mixed.length).toBeGreaterThanOrEqual(1);
  });

  it("ترتيب العرض مخلوط وغير مرتّب حسب الدروس", () => {
    expect(DISPLAY_ORDER).toHaveLength(10);
    expect(new Set(DISPLAY_ORDER).size).toBe(10);
    const seq = DISPLAY_ORDER.map((id) => QUESTIONS.find((q) => q.id === id)!.branches[0].lesson);
    expect(seq.join("")).not.toBe("1112223333");
    expect(new Set(seq).size).toBeGreaterThanOrEqual(3);
  });

  it("كل سؤال اختيار يحوي أربع بدائل بحروف لاتينية كبيرة", () => {
    for (const q of QUESTIONS) {
      for (const b of q.branches) {
        if (b.kind === "mcq") {
          expect(b.options).toHaveLength(4);
          expect(b.answer).toBeGreaterThanOrEqual(0);
          expect(b.answer).toBeLessThan(4);
        }
      }
    }
  });

  it("اجتاز الفحص الآلي بالكامل دون أي بند فاشل", () => {
    const failed = VALIDATION.filter((c) => !c.ok);
    expect(failed.map((f) => `${f.id}: ${f.label}`)).toEqual([]);
    expect(VALIDATION_PASSED).toBe(true);
    expect(VALIDATION.length).toBeGreaterThanOrEqual(30);
  });
});

/* ================================================================== */
/* 2) التصحيح                                                          */
/* ================================================================== */

describe("محرّك التصحيح", () => {
  it("الإجابة النموذجية الكاملة تعطي 100 من 100", () => {
    const g = gradeExam(QUESTIONS, correctAnswers());
    expect(g.obtained).toBe(100);
    expect(g.max).toBe(100);
    expect(g.percent).toBe(100);
    expect(g.correct).toBe(30);
    expect(g.unanswered).toBe(0);
  });

  it("عدم الإجابة يعطي صفراً وكل الفروع غير مجاب", () => {
    const g = gradeExam(QUESTIONS, {});
    expect(g.obtained).toBe(0);
    expect(g.unanswered).toBe(30);
    expect(g.correct + g.partial + g.wrong).toBe(0);
  });

  it("العلامات الجزئية تُحتسب حسب أجزاء الفرع", () => {
    const a = correctAnswers();
    // سؤال قصير بجزئين: نُجب عن الجزء الأول فقط
    a["Q10b"] = "مشتركة";
    // سؤال عددي: حقلان من أربعة صحيحان
    a["Q10a"] = ["13", "10", "0", "0"];
    const g = gradeExam(QUESTIONS, a);
    const q10 = g.questions.find((q) => q.question.id === "Q10")!;
    const b1 = q10.branches[0]; // numbers
    const b2 = q10.branches[1]; // short
    expect(b1.obtained).toBe(2); // حقلان × 1
    expect(b2.obtained).toBe(1); // جزء النوع فقط
    expect(g.partial).toBeGreaterThanOrEqual(2);
  });

  it("المطابقة تُحتسب بندًا بندًا", () => {
    const a = correctAnswers();
    a["Q5c"] = [0, 0, 0, 0]; // صحيحان فقط: H2O و NH3
    const g = gradeExam(QUESTIONS, a);
    const q5 = g.questions.find((q) => q.question.id === "Q5")!;
    const match = q5.branches[2];
    expect(match.obtained).toBe(2);
    expect(match.partial).toBe(true);
  });

  it("الصواب/الخطأ يفصل علامة الحكم عن علامة التصحيح", () => {
    const a = correctAnswers();
    a["Q2c"] = { j: false, c: "" }; // حكم صحيح بلا تصحيح
    const g = gradeExam(QUESTIONS, a);
    const q2 = g.questions.find((q) => q.question.id === "Q2")!;
    const tf = q2.branches[2];
    expect(tf.obtained).toBe(1); // judgementMark
    expect(tf.max).toBe(3);
  });

  it("يقبل الإجابات المكافئة في الأسئلة القصيرة بلا مطابقة حرفية", () => {
    const a = correctAnswers();
    a["Q4a"] = "٢، ٨، ٨، ٢";
    a["Q6b"] = "  نترات   الألمنيوم  ";
    const g = gradeExam(QUESTIONS, a);
    expect(g.questions.find((q) => q.question.id === "Q4")!.branches[0].obtained).toBe(4);
    expect(g.questions.find((q) => q.question.id === "Q6")!.branches[1].obtained).toBe(3);
  });
});

/* ================================================================== */
/* 3) تقرير TXT                                                        */
/* ================================================================== */

describe("تقرير TXT", () => {
  it("يتضمّن الاسم والعلامة والتفسيرات وبلا حقل شعبة وبلا زمن", () => {
    const g = gradeExam(QUESTIONS, correctAnswers());
    const txt = buildReport("سارة أحمد", g);
    expect(txt).toContain("اسم الطالب: سارة أحمد");
    expect(txt).toContain("العلامة النهائية: 100 من 100");
    expect(txt).toContain("النسبة المئوية: 100%");
    expect(txt).toContain("التفسير العلمي");
    expect(txt).toContain("الإجابة الصحيحة");
    expect(txt).toContain("Q10a");
    expect(txt).not.toMatch(/شعبة/);
    expect(txt).not.toMatch(/المدرسة|رقم الطالب|البريد|الهاتف/);
    expect(txt).not.toMatch(/الوقت المتبقي|المؤقّت|الزمن المستغرق|دقيقة|ثانية/);
  });

  it("يحوي جميع الأسئلة العشرة والثلاثين فرعاً", () => {
    const g = gradeExam(QUESTIONS, {});
    const txt = buildReport("طالب", g);
    for (let i = 1; i <= 10; i += 1) expect(txt).toContain(`السؤال ${i} من 10`);
    for (const q of QUESTIONS) for (const b of q.branches) expect(txt).toContain(`[${b.id}]`);
  });
});

/* ================================================================== */
/* 4) واجهة الطالب                                                     */
/* ================================================================== */

describe("واجهة الطالب", () => {
  const start = (name: string) => {
    render(<App />);
    fireEvent.change(screen.getByLabelText("Student Name — اسم الطالب"), { target: { value: name } });
    fireEvent.click(screen.getByRole("button", { name: "بدء الاختبار" }));
  };

  it("لا يبدأ الاختبار دون اسم", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "بدء الاختبار" }));
    expect(screen.getByRole("alert").textContent).toMatch(/اسم الطالب/);
    expect(screen.queryAllByText(/Question 01/).length).toBe(0);
  });

  it("يعرض عنوان الاختبار ويدخل بكتابة الاسم", () => {
    render(<App />);
    expect(document.body.textContent).toContain("Grade 8 – Chemistry");
    fireEvent.change(screen.getByLabelText("Student Name — اسم الطالب"), { target: { value: "ليان" } });
    fireEvent.click(screen.getByRole("button", { name: "بدء الاختبار" }));
    expect(screen.getAllByText("ليان").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Question 01/).length).toBeGreaterThan(0);
  });

  it("لا يعرض اسم درس أو وحدة أو صفحة أو مصدر السؤال للطالب", () => {
    start("خالد");
    const text = document.body.textContent ?? "";
    expect(text).not.toMatch(/الدرس الأول|الدرس الثاني|الدرس الثالث|الوحدة الأولى/);
    expect(text).not.toMatch(/شعبة|المدرسة|رقم الطالب/);
    expect(text).not.toMatch(/chemistryLesson|src\/data/);
    expect(text).not.toMatch(/صفحة\s*\d/);
  });

  it("لا يكشف التفسيرات أو الإجابات الصحيحة قبل التسليم", () => {
    start("خالد");
    const text = document.body.textContent ?? "";
    expect(text).not.toContain("الإجابة الصحيحة");
    expect(text).not.toContain("التفسير العلمي");
    expect(text).not.toContain("18 − 8 = 10");
    expect(text).not.toContain("علامة جزئية");
  });

  it("لا يعرض أي مؤقّت أو وقت", () => {
    start("خالد");
    const text = document.body.textContent ?? "";
    expect(text).not.toMatch(/المؤقّت|الوقت المتبقي|الزمن|دقائق|ثوان/);
    expect(document.querySelector("[data-timer]")).toBeNull();
  });

  it("ينتقل بين الأسئلة ويحفظ التقدّم في localStorage", () => {
    start("خالد");
    fireEvent.click(screen.getAllByRole("button", { name: "السؤال التالي" })[0]);
    expect(screen.getAllByText(/Question 02/).length).toBeGreaterThan(0);
    const raw = window.localStorage.getItem("g8chem.attempt.v1");
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!);
    expect(parsed.name).toBe("خالد");
    expect(parsed.order).toEqual(DISPLAY_ORDER);
    expect(parsed.current).toBe(1);
    expect(parsed.submitted).toBe(false);
  });

  it("يعيد ترتيب الأسئلة المحفوظ بعد إعادة التحميل", () => {
    start("خالد");
    fireEvent.click(screen.getAllByRole("button", { name: "السؤال التالي" })[0]);
    const saved = JSON.parse(window.localStorage.getItem("g8chem.attempt.v1")!);
    cleanup();
    render(<App />);
    const again = JSON.parse(window.localStorage.getItem("g8chem.attempt.v1")!);
    expect(again.order).toEqual(saved.order);
    expect(again.current).toBe(saved.current);
    expect(screen.getAllByText(/Question 02/).length).toBeGreaterThan(0);
  });

  it("يردّ الإجابة المختارة ويبقى محفوظة", () => {
    start("خالد");
    const options = screen
      .getAllByRole("button")
      .filter((b) => b.hasAttribute("aria-pressed") && (b.textContent ?? "").trim().length > 5);
    expect(options.length).toBeGreaterThan(0);
    fireEvent.click(options[0]);
    const saved = JSON.parse(window.localStorage.getItem("g8chem.attempt.v1")!);
    expect(Object.keys(saved.answers).length).toBe(1);
  });

  it("التسليم مباشر بلا نافذة تأكيد ويعرض النتيجة والتفسيرات", () => {
    start("سارة");
    const submit = screen.getAllByRole("button", { name: "تسليم الاختبار" })[0];
    fireEvent.click(submit);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getAllByText("سارة").length).toBeGreaterThan(0);
    expect(screen.getAllByText("الإجابة الصحيحة").length).toBe(30);
    expect(screen.getAllByText("التفسير العلمي").length).toBe(30);
    expect(screen.getByText("0%")).toBeTruthy();
    expect(window.localStorage.getItem("g8chem.attempt.v1")).toBeNull();
  });

  it("شريط التواصل يحمل الرقم وواتساب الصحيحين بلا شعار منصة", () => {
    render(<App />);
    const tel = document.querySelector('a[href="tel:0930215022"]');
    expect(tel).toBeTruthy();
    const wa = document.querySelector('a[href="https://wa.me/963930215022"]');
    expect(wa).toBeTruthy();
    expect(document.body.textContent).toContain("المهندس سومر شاهين");
    expect(document.body.textContent).not.toMatch(/Arena|منصة\s*\w+/i);
    const waSvg = wa!.querySelector("svg");
    expect(waSvg).toBeTruthy();
    expect(waSvg!.getAttribute("viewBox")).toBe("0 0 24 24");
  });
});

/* ================================================================== */
/* 5) منطقة المعلم                                                     */
/* ================================================================== */

describe("منطقة المعلم", () => {
  it("تفتح بكلمة المرور الصحيحة وترفض الخاطئة", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "منطقة المعلم" }));
    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: "دخول" }));
    expect(screen.getByRole("alert").textContent).toMatch(/غير صحيحة/);

    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "somer173" } });
    fireEvent.click(screen.getByRole("button", { name: "دخول" }));
    expect(screen.getByText(/اجتاز بنك الأسئلة/)).toBeTruthy();
  });

  it(" تعرض خريطة التغطية بثلاثين فرعاً وتوزيع العلامات وترتيب العرض", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "منطقة المعلم" }));
    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "somer173" } });
    fireEvent.click(screen.getByRole("button", { name: "دخول" }));

    fireEvent.click(screen.getByRole("button", { name: "خريطة التغطية" }));
    expect(screen.getByText(/سجل المصادر/)).toBeTruthy();
    expect(document.body.textContent).toContain("chemistryLesson3.ts");

    fireEvent.click(screen.getByRole("button", { name: "توزيع العلامات" }));
    expect(screen.getByText(/المجموع يساوي 100 علامة بالضبط/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "ترتيب العرض" }));
    expect(screen.getByText(/ترتيب الأسئلة المعروض للطالب/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "بنك الأسئلة والمفاتيح" }));
    expect(screen.getAllByText(/الإجابة النموذجية/).length).toBe(30);
    expect(screen.getAllByText(/التفسير العلمي/).length).toBe(30);

    fireEvent.click(screen.getByRole("button", { name: "محاولات الطلاب" }));
    expect(screen.getByText(/لا توجد محاولات مسجّلة بعد/)).toBeTruthy();
    expect(document.body.textContent).toMatch(/تنبيه أمني/);
  });

  it("لا تُعرض حلول المعلم في واجهة الطالب قبل التسليم", () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText("Student Name — اسم الطالب"), { target: { value: "نور" } });
    fireEvent.click(screen.getByRole("button", { name: "بدء الاختبار" }));
    expect(document.body.textContent).not.toContain("الإجابة النموذجية");
    expect(document.body.textContent).not.toContain("خريطة التغطية");
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import App from "../App";
import { StartScreen } from "./StartScreen";
import { QuizScreen } from "./QuizScreen";
import { ResultsScreen } from "./ResultsScreen";
import { SubmitReview } from "./SubmitReview";
import { TeacherArea } from "./TeacherArea";
import { problems } from "../data/questions";
import { EXAM_ID, TEACHER_PASSWORD } from "../config";
import { KEYS, store, teacherAuth } from "../lib/storage";
import { MemoryStorage, makeAttempt, perfectAnswers } from "../lib/test-helpers";

let local: MemoryStorage;
let session: MemoryStorage;

beforeEach(() => {
  local = new MemoryStorage();
  session = new MemoryStorage();
  vi.stubGlobal("localStorage", local);
  vi.stubGlobal("sessionStorage", session);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const noop = () => {};

describe("عرض الشاشات مع الحفاظ على تصميم المصدر", () => {
  it("شاشة البداية تعرض العنوان المطلوب و10 مسائل و40 فقرة", () => {
    const html = renderToStaticMarkup(<StartScreen initialName="" hasSavedProgress={false} onStart={noop} />);
    expect(html).toContain("Grade 8 Geometry U1 &amp; U2");
    expect(html).toContain("اسم الطالب");
    expect(html).toContain("بدء الاختبار");
    expect(html).toContain("مسائل رئيسية");
    expect(html).toContain("فقرة اختيار من متعدد");
    expect(html).toContain("<svg");
  });

  it("كل مسائل الاختبار وشكلها تُعرض دون أسماء المهارات أو الحلول", () => {
    for (let index = 0; index < problems.length; index++) {
      const html = renderToStaticMarkup(
        <QuizScreen answers={{}} onAnswer={noop} onSubmit={noop} current={index} onNavigate={noop} name="طالب تجريبي" />
      );
      expect(html).toContain(`>المسألة ${index + 1}</h2>`);
      expect(html).toContain("<svg");
      expect(html).toContain("تسليم الاختبار");
      expect(html).not.toContain("الإجابة الصحيحة");
      expect(html).not.toContain("الحل:");
      expect(html).not.toContain("القاعدة:");
      for (const item of problems[index].items) expect(html).not.toContain(`>${item.skill}</span>`);
    }
  });

  it("مراجعة ما قبل التسليم تعرض الإجابات كلها ولا تكشف التصحيح", () => {
    const empty = renderToStaticMarkup(<SubmitReview answers={{}} onCancel={noop} onConfirm={noop} />);
    expect(empty).toContain("المراجعة قبل التسليم");
    expect(empty.match(/إجابتك:/g)).toHaveLength(40);
    expect(empty.match(/— لم تُجب —/g)).toHaveLength(40);
    expect(empty).not.toContain("الإجابة الصحيحة");
    expect(empty).not.toContain("الحل:");
    expect(empty).not.toContain("القاعدة:");

    const partial = renderToStaticMarkup(<SubmitReview answers={{ q1a: 1 }} onCancel={noop} onConfirm={noop} />);
    expect(partial).toContain("أجبت عن");
    expect(partial).toContain("1/40");
    expect(partial).toContain("تبقّى 39 فقرة غير مجابة");
    expect(partial).not.toContain("الإجابة الصحيحة");
  });

  it("النتائج تعرض 40/40 والتوزيع والحلول وحالة الإرسال دون ادعاء نجاح غير مؤكد", () => {
    const answers = perfectAnswers();
    const html = renderToStaticMarkup(
      <ResultsScreen name="طالب تجريبي" answers={answers} onNewAttempt={noop} sendStatus="failed" onResend={noop} />
    );
    expect(html).toContain("40/40");
    expect(html).toContain("المراجعة التفصيلية والحلول");
    expect(html).toContain("توزيع العلامات حسب الدروس");
    expect(html).toContain("المسألتان 9 و10 مشتركتان");
    expect(html).toContain("لم يؤكّد الخادم الاستلام");
    expect(html).toContain("إعادة الإرسال");
    expect(html).not.toContain("تم تأكيد استلام النتيجة بنجاح");
  });

  it("حالة نجاح الإرسال تظهر فقط عند تمرير نجاح مؤكد", () => {
    const html = renderToStaticMarkup(
      <ResultsScreen name="طالب تجريبي" answers={{}} onNewAttempt={noop} sendStatus="success" />
    );
    expect(html).toContain("تم تأكيد استلام النتيجة بنجاح");
    expect(html).not.toContain("لم يؤكّد الخادم الاستلام");
  });

  it("بوابة المعلم لا تكشف بنك الأسئلة قبل المصادقة", () => {
    const html = renderToStaticMarkup(<TeacherArea onBack={noop} />);
    expect(html).toContain("منطقة المعلم");
    expect(html).toContain('type="password"');
    expect(html).not.toContain("بنك الأسئلة والحلول");
    expect(TEACHER_PASSWORD).toBe("somer173");
  });

  it("بعد مصادقة المعلم تظهر الحلول والإجابات الصحيحة", () => {
    teacherAuth.auth();
    const html = renderToStaticMarkup(<TeacherArea onBack={noop} />);
    expect(html).toContain("بنك الأسئلة والحلول (40 فقرة)");
    expect(html).toContain("الإجابة الصحيحة");
    expect(html).toContain("خطوات الحل والتفسير");
    expect(html.match(/الإجابة الصحيحة/g)?.length).toBeGreaterThanOrEqual(40);
  });

  it("التطبيق يستعيد الاسم والإجابات والمسألة المحفوظة", () => {
    store.setName("طالب تجريبي");
    store.setAnswers({ q5a: 1 });
    store.setCurrent(4);
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain("طالب تجريبي");
    expect(html).toContain(">المسألة 5</h2>");
    expect(html).toContain('aria-pressed="true"');
  });

  it("التطبيق يفتح النتائج مباشرة عند وجود تسليم محفوظ", () => {
    store.setName("طالب تجريبي");
    store.setSubmitted(perfectAnswers());
    store.setLastAttempt(makeAttempt());
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain("نتيجة اختبار الهندسة – الصف الثامن");
    expect(html).toContain("40/40");
  });
});

describe("عزل التخزين واستعادة التقدم", () => {
  it("جميع المفاتيح معزولة بمعرّف الاختبار", () => {
    for (const key of Object.values(KEYS)) expect(key.startsWith(`${EXAM_ID}:`)).toBe(true);
    expect(KEYS.answers).not.toBe("geo8q.answers");
  });

  it("يتجاهل مفاتيح الاختبارات الأخرى ويقبل إجابات الاختيار الصالحة فقط", () => {
    local.setItem("geo8q.answers", JSON.stringify({ q1a: 0 }));
    local.setItem("grade-5-math-unit1:answers", JSON.stringify({ q1a: 0 }));
    expect(store.getAnswers()).toEqual({});
    store.setAnswers({ q1a: 2, q1b: 9, q1c: -1, q1d: 1.5 });
    expect(store.getAnswers()).toEqual({ q1a: 2 });
  });

  it("يحفظ الحالة والتوقيت والمحاولة دون تكرار السجل", () => {
    store.setSubmitted({ q1a: 1 });
    store.setStartedAt(1000);
    store.setCurrent(9);
    const attempt = makeAttempt();
    store.addAttempt(attempt);
    store.addAttempt(attempt);
    expect(store.getSubmitted()).toEqual({ q1a: 1 });
    expect(store.getStartedAt()).toBe(1000);
    expect(store.getCurrent()).toBe(9);
    expect(store.getAttempts()).toHaveLength(1);
    store.setLastAttempt(attempt);
    expect(store.getLastAttempt()?.id).toBe(attempt.id);
  });

  it("إعادة المحاولة تمسح التقدم النشط فقط وتحتفظ بالسجل والتفضيلات", () => {
    store.setName("طالب تجريبي");
    store.setMuted(true);
    store.setAnswers({ q1a: 1 });
    store.setSubmitted({ q1a: 1 });
    store.setStartedAt(1000);
    store.setCurrent(3);
    store.addAttempt(makeAttempt());
    local.setItem("another-exam:answers", "keep");
    store.resetAttempt();
    expect(store.getAnswers()).toEqual({});
    expect(store.getSubmitted()).toBeNull();
    expect(store.getStartedAt()).toBeNull();
    expect(store.getCurrent()).toBe(0);
    expect(store.getLastAttempt()).toBeNull();
    expect(store.getName()).toBe("طالب تجريبي");
    expect(store.getMuted()).toBe(true);
    expect(store.getAttempts()).toHaveLength(1);
    expect(local.getItem("another-exam:answers")).toBe("keep");
  });

  it("مصادقة المعلم معزولة في sessionStorage", () => {
    session.setItem("geo8q.teacherAuth", "1");
    expect(teacherAuth.isAuthed()).toBe(false);
    teacherAuth.auth();
    expect(session.getItem(KEYS.teacher)).toBe("1");
    expect(teacherAuth.isAuthed()).toBe(true);
    teacherAuth.logout();
    expect(teacherAuth.isAuthed()).toBe(false);
  });
});

// @vitest-environment jsdom
/**
 * اختبار سير العمل الكامل (jsdom) — المرحلة الطالب والمعلم:
 *  · بوابة الاسم ثم بدء الاختبار.
 *  · التنقل بين الأسئلة والإجابة عن كل الأنواع.
 *  · حفظ التقدم واستعادته بعد إعادة التحميل.
 *  · مراجعة الإجابات قبل التسليم (بلا مفاتيح).
 *  · صفحة النتيجة والتوزيع على الدروس.
 *  · توليد تقرير TXT عربي.
 *  · بوابة كلمة المرور somer173 + التصحيح اليدوي + إعادة الإرسال.
 *
 * كل الإرسال يمرّ عبر fetch وهمي؛ لا اتصال شبكة حقيقي.
 */
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { EXAM_ID } from "../config";
import { QUESTIONS } from "../exam/questions";
import { computeResults, mmss, totalMarks } from "../exam/grading";
import { storage } from "../exam/storage";
import { pendingKey } from "../exam/submit";
import { downloadTxt } from "../screens/Results";
import type { AnswerValue, Answers } from "../exam/types";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let container: HTMLDivElement | null = null;
let fetchCalls: { url: string; init: RequestInit }[] = [];
let fetchFail = false;
let blobs: Blob[] = [];

const tick = (ms = 25) => new Promise((r) => setTimeout(r, ms));

async function mount() {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root!.render(React.createElement(App));
    await tick(40);
  });
}
async function unmount() {
  if (root) {
    await act(async () => {
      root!.unmount();
      await tick(10);
    });
    root = null;
  }
  if (container) {
    container.remove();
    container = null;
  }
}
async function click(el: Element | null | undefined) {
  if (!el) throw new Error("element not found");
  await act(async () => {
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    await tick(25);
  });
}
async function type(el: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const proto = el instanceof HTMLTextAreaElement ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")!.set!;
  await act(async () => {
    setter.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    await tick(15);
  });
}
const byText = (txt: string, sel = "button") =>
  [...document.querySelectorAll(sel)].find((b) => b.textContent?.replace(/\s+/g, " ").trim() === txt);

/* إجابة صحيحة لفرع واحد داخل الحالة مباشرة (تمر عبر واجهة المستخدم للنماذج النموذجية) */
function perfectAnswers(): Answers {
  const a: Answers = {};
  for (const q of QUESTIONS)
    for (const b of q.branches) {
      if (b.type === "mcq" || b.type === "wordpick") a[b.id] = b.correct;
      else if (b.type === "fill") a[b.id] = b.accept[0];
      else if (b.type === "tf") a[b.id] = b.isTrue ? { judge: "صح" } : { judge: "خطأ", fix: b.correctFix };
      else if (b.type === "classify") a[b.id] = Object.fromEntries(b.items.map((it, i) => [i, it.correct]));
      else if (b.type === "slots") a[b.id] = Object.fromEntries(b.slots.map((sl, i) => [i, sl.correct]));
      else if (b.type === "open") a[b.id] = "يبحثون في المشكلات ويدرسون بجد ونشاط";
    }
  return a;
}

/** محاولة مسلّمة محفوظة في التخزين المحلي (تُحاكي طالبًا أنهى الاختبار). */
function saveSubmittedAttempt(attemptId = "attempt-e2e-1", name = "سارة", manualScores: Record<string, number> = {}) {
  const now = Date.now();
  const answers = perfectAnswers();
  const res = computeResults(QUESTIONS, answers, manualScores);
  const rec = {
    id: "att-e2e",
    attemptId,
    name,
    startedAt: now - 600_000,
    deadline: now + 600_000,
    answers,
    idx: 0,
    submitted: true,
    submittedAt: now - 60_000,
    submitReason: "manual",
    timeUsed: 540,
    manualScores,
    finalized: res.finalized,
  };
  storage.saveCurrent(rec);
  storage.saveArchive([rec]);
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  fetchCalls = [];
  fetchFail = false;
  blobs = [];
  window.scrollTo = (() => {}) as typeof window.scrollTo;
  Element.prototype.scrollIntoView = () => {};
  window.URL.createObjectURL = (b: Blob) => {
    blobs.push(b);
    return "blob:mock";
  };
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = () => {};
  window.print = () => {};
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      fetchCalls.push({ url, init });
      if (fetchFail) throw new Error("network down");
      return { text: async () => JSON.stringify({ ok: true }) };
    }),
  );
});

afterEach(async () => {
  await unmount();
  vi.unstubAllGlobals();
});

describe("بوابة الطالب والاختبار", () => {
  it("الاسم إلزامي، ثم يبدأ الاختبار ويحفظ كل إجابة ويستعيدها", async () => {
    await mount();
    expect(byText("بدء الاختبار")).toBeTruthy();

    // الاسم إلزامي
    await click(byText("بدء الاختبار"));
    expect(document.querySelector("#nameField")?.className).toContain("invalid");

    await type(document.querySelector<HTMLInputElement>("#studentName")!, "  محمد  ");
    await click(byText("بدء الاختبار"));

    expect(document.querySelector("#view-exam")).toBeTruthy();
    expect(document.querySelector("#hudNum")?.textContent).toBe("1");
    expect(document.querySelector("#palette")?.querySelectorAll("button").length).toBe(10);

    // السؤال الأول: ثلاث فروع — اختر الخيار الصحيح الأول ثم انتقل
    const q1 = QUESTIONS[0];
    const firstOpt = document.querySelectorAll("#qCard .branch .opt");
    await click(firstOpt[0]);
    expect(document.querySelector("#answeredCount")?.textContent).toBe("0"); // الفرع الأول أجيب جزئيًا فقط

    // إجابة كاملة بالسؤال الأول عبر الواجهة (mcq + mcq + tf)
    const q1a = firstOpt[(q1.branches[0] as { correct: number }).correct];
    await click(q1a);
    const q1bCorrect = (q1.branches[1] as { correct: number }).correct;
    await click(document.querySelectorAll("#qCard .branch")[1].querySelectorAll(".opt")[q1bCorrect]);
    await click([...document.querySelectorAll("#qCard .tf-btn")].find((b) => b.textContent?.includes("خطأ"))!);
    await click(document.querySelectorAll("#qCard .fix-area .opt")[(q1.branches[2] as { correctFix: number }).correctFix]);
    expect(document.querySelector("#answeredCount")?.textContent).toBe("1");

    // الحفظ في المفاتيح المعزولة بهذا الاختبار
    const saved = storage.loadCurrent<{ name: string; answers: Record<string, AnswerValue> }>();
    expect(saved?.name).toBe("محمد");
    expect(Object.keys(saved!.answers).length).toBe(3);
    const keys = Object.keys(localStorage);
    expect(keys.every((k) => k.includes(EXAM_ID))).toBe(true);

    // التنقل بين الأسئلة
    await click(byText("التالي"));
    expect(document.querySelector("#hudNum")?.textContent).toBe("2");
    await click(document.querySelectorAll("#palette button")[4]);
    expect(document.querySelector("#hudNum")?.textContent).toBe("5");

    // إعادة التحميل: يستعيد المحاولة كما هي ويستكمل من موضعها
    await unmount();
    await mount();
    expect(document.querySelector("#view-exam")).toBeTruthy();
    expect(document.querySelector("#hudNum")?.textContent).toBe("5");
    expect(document.querySelector("#answeredCount")?.textContent).toBe("1");
  }, 20000);

  it("صفحة البداية تعرض العدد الصحيح: 10 أسئلة و30 فرعًا و40 علامة", async () => {
    await mount();
    const meta = [...document.querySelectorAll(".meta-chip")].map((m) => m.textContent?.replace(/\s+/g, " ").trim());
    expect(meta[0]).toContain("10 أسئلة");
    expect(meta[0]).toContain("30 فرعًا");
    expect(meta[1]).toContain("40 دقيقة");
    expect(meta[2]).toContain("40 علامة");
  });
});

describe("المراجعة والتسليم والنتيجة", () => {
  it("المراجعة تعرض الإجابات بلا مفاتيح، ثم التسليم يعطي 38/40 آليًا", async () => {
    const now = Date.now();
    storage.saveCurrent({
      id: "att-live",
      attemptId: "attempt-live-1",
      name: "ليان",
      startedAt: now,
      deadline: now + 2_400_000,
      answers: perfectAnswers(),
      idx: 0,
      submitted: false,
      submittedAt: null,
      submitReason: null,
      timeUsed: 0,
      manualScores: {},
      finalized: false,
    });
    await mount();
    expect(document.querySelector("#view-exam")).toBeTruthy();

    await click(document.querySelector("#submitBtn"));
    expect(document.querySelector("#reviewModal")).toBeTruthy();
    const modal = document.querySelector("#reviewModal")!;
    // لا تسريب للمفاتيح قبل التسليم
    expect(modal.textContent).not.toContain("الإجابة المقترحة");
    expect(modal.textContent).not.toContain("القاعدة");
    expect(modal.textContent).toContain("مراجعة الإجابات قبل التسليم");
    expect(modal.querySelectorAll(".rv-item").length).toBe(10);

    // العودة للاختبار ثم المراجعة ثم التأكيد
    await click(byText("العودة إلى الاختبار"));
    expect(document.querySelector("#reviewModal")).toBeNull();
    await click(document.querySelector("#submitBtn"));
    await click(byText("تأكيد التسليم"));

    expect(document.querySelector("#view-results")).toBeTruthy();
    const score = document.querySelector(".res-score-line")?.textContent?.replace(/\s+/g, " ");
    expect(score).toContain("38 / 38");
    expect(score).toContain("2 علامة بانتظار التصحيح اليدوي");
    expect(document.querySelector("#lessonTable")).toBeTruthy();
    expect(document.querySelector("#lessonTable")?.textContent).toContain("المجموع النهائي (بلا احتساب مزدوج)");
    expect(document.querySelector("#lessonTable")?.textContent).toContain("38 / 40");

    // الإرسال الوهمي تم: 12 حقلًا مع الحقول المعتمدة
    expect(fetchCalls.length).toBeGreaterThanOrEqual(1);
    const body = JSON.parse(fetchCalls[0].init.body as string);
    expect(Object.keys(body)).toHaveLength(12);
    expect(body.examId).toBe(EXAM_ID);
    expect(body.examTitle).toBe("Grade 5 Arabic U1&U2&U3L1");
    expect(body.studentName).toBe("ليان");
    expect((fetchCalls[0].init.headers as Record<string, string>)["Content-Type"]).toBe("text/plain;charset=utf-8");
    expect(body.summary.max).toBe(totalMarks(QUESTIONS));
    expect(document.querySelector("#sendCard")?.className).toContain("success");
  }, 20000);

  it("التقرير TXT: BOM ومحتوى عربي كامل — وزر التنزيل ينتج الملف نفسه", async () => {
    saveSubmittedAttempt("attempt-txt-1", "نور");
    await mount();
    expect(document.querySelector("#view-results")).toBeTruthy();
    const att = storage.loadCurrent<Parameters<typeof downloadTxt>[0]>()!;
    const text = downloadTxt(att, att.answers, att.manualScores);
    expect(text.charCodeAt(0)).toBe(0xfeff);
    expect(text).toContain("تقرير اختبار اللغة العربية – الصف الخامس الأساسي");
    expect(text).toContain("الطالب: نور");
    expect(text).toContain("توزيع العلامات على الوحدات والدروس");
  }, 20000);

  it("فشل الإرسال: يحفظ المحاولة معلّقة وزر إعادة الإرسال ينجح بالمعرّف نفسه", async () => {
    fetchFail = true;
    storage.saveCurrent({
      id: "att-fail",
      attemptId: "attempt-fail-1",
      name: "هادي",
      startedAt: Date.now(),
      deadline: Date.now() + 2_400_000,
      answers: perfectAnswers(),
      idx: 0,
      submitted: false,
      submittedAt: null,
      submitReason: null,
      timeUsed: 0,
      manualScores: {},
      finalized: false,
    });
    await mount();
    await click(document.querySelector("#submitBtn"));
    await click(byText("تأكيد التسليم"));

    // المحاولة الأولى فشلت فورًا؛ بعد 3 محاولات (2s ثم 5s) تُحفظ المحاولة معلّقة
    expect(fetchCalls.length).toBeGreaterThanOrEqual(1);
    await vi.waitFor(() => expect(localStorage.getItem(pendingKey("attempt-fail-1"))).toBeTruthy(), { timeout: 9000 });
    await vi.waitFor(() => expect(document.querySelector("#sendCard")?.className).toContain("failed"), { timeout: 9000 });

    // إعادة الإرسال بالزر بالمعرّف نفسه
    fetchFail = false;
    await click(document.querySelector("#resendBtn"));
    await tick(120);
    const resent = fetchCalls.find((c) => {
      try {
        return JSON.parse(c.init.body as string).attemptId === "attempt-fail-1";
      } catch {
        return false;
      }
    });
    expect(resent).toBeTruthy();
    expect((resent!.init.headers as Record<string, string>)["Content-Type"]).toBe("text/plain;charset=utf-8");
    // عند نجاح إعادة الإرسال يُحذف المفتاح المعلّق
    await vi.waitFor(() => expect(localStorage.getItem(pendingKey("attempt-fail-1"))).toBeNull(), { timeout: 8000 });
    expect(document.querySelector("#sendCard")?.className).toContain("success");
  }, 20000);
});

describe("بوابة المعلم", () => {
  it("كلمة المرور مطلوبة: الخاطئة ترفض والصحيحة تفتح منطقة المعلم", async () => {
    await mount();
    await click(document.querySelector("#teacherBtn"));
    expect(document.querySelector("#teacherModal")).toBeTruthy();

    await type(document.querySelector<HTMLInputElement>("#teacherPass")!, "wrong-pass");
    await click(byText("دخول"));
    expect(document.querySelector("#teacherModalCard")?.className).toContain("invalid");
    expect(document.querySelector("#view-teacher")).toBeNull();

    await type(document.querySelector<HTMLInputElement>("#teacherPass")!, "somer173");
    await click(byText("دخول"));
    expect(document.querySelector("#view-teacher")).toBeTruthy();
    expect(document.querySelector("#tPanel-keys")?.textContent).toContain("معايير توزيع العلامات");
    expect(document.querySelector("#tPanel-keys")?.textContent).toContain("38 آلية + 2 يدوي");
    expect(document.querySelector("#teacherModal")).toBeNull();
  }, 20000);

  it("التصحيح اليدوي في منطقة المعلم يجعل النتيجة نهائية 40/40", async () => {
    saveSubmittedAttempt("attempt-manual-1", "رزان");
    await mount();
    await click(document.querySelector("#teacherBtn"));
    await type(document.querySelector<HTMLInputElement>("#teacherPass")!, "somer173");
    await click(byText("دخول"));

    await click(byText("المحاولات والنتائج"));
    await vi.waitFor(() => expect(document.querySelector(".attempt-row")).toBeTruthy(), { timeout: 5000 });
    await click(document.querySelector(".attempt-row"));
    expect(document.querySelector("#attemptDetail")?.textContent).toContain("التصحيح اليدوي");

    const input = document.querySelector<HTMLInputElement>('[data-grade="q4b"]')!;
    await type(input, "2");
    await click(document.querySelector("#saveManual"));
    await tick(40);
    expect(document.querySelector("#attemptDetail")?.textContent).toContain("40 / 40");
  }, 20000);
});

describe("عزل التخزين", () => {
  it("كل مفاتيح التخزين تحتوي EXAM_ID ولا تشترك مع أي اختبار آخر", async () => {
    await mount();
    await type(document.querySelector<HTMLInputElement>("#studentName")!, "عزل");
    await click(byText("بدء الاختبار"));
    const keys = Object.keys(localStorage);
    expect(keys.length).toBeGreaterThan(0);
    for (const k of keys) expect(k).toContain(EXAM_ID);
    expect(mmss(2400)).toBe("40:00");
  }, 20000);
});

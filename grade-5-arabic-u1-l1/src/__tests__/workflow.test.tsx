// @vitest-environment jsdom
/**
 * اختبار سير العمل الكامل (jsdom) — الطالب ثم المعلم:
 *  · إدخال الاسم ثم بدء الاختبار.
 *  · الإجابة من الواجهة (اختيار من متعدد، توصيل، ترتيب، تصنيف، كتابة).
 *  · حفظ التقدم مع مفاتيح معزولة بـ EXAM_ID، واستعادته بعد إعادة التركيب.
 *  · مراجعة الإجابات قبل التسليم بلا كشف أي مفتاح أو شرح.
 *  · التسليم ← صفحة النتيجة ← تفصيل الإجابات والحلول.
 *  · تقرير TXT عربي مع BOM.
 *  · فشل الإرسال يحفظ المحاولة معلّقة، ثم زر إعادة الإرسال ينجح بنفس attemptId.
 *  · بوابة المعلم somer173: المرفوض يُرفض، والمقبول يفتح الأسئلة والتصحيح.
 *
 * كل الإرسال عبر fetch وهمي؛ لا اتصال شبكة حقيقي ولا بيانات طلاب حقيقية.
 */
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { EXAM_ID, STORAGE_KEYS, TEACHER_PASSWORD } from "../config";
import { QUESTIONS } from "../data/quiz";
import { pendingKey } from "../lib/submit";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let container: HTMLDivElement | null = null;
let fetchCalls: { url: string; init: RequestInit }[] = [];
let fetchFail = false;
let blobs: Blob[] = [];

const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms));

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

const byText = (txt: string, sel = "button", scope: ParentNode = document) =>
  [...scope.querySelectorAll(sel)].find((b) => b.textContent?.replace(/\s+/g, " ").trim() === txt);

const text = () => document.body.textContent?.replace(/\s+/g, " ") ?? "";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  fetchCalls = [];
  fetchFail = false;
  blobs = [];
  vi.stubGlobal("fetch", (url: string, init: RequestInit) => {
    fetchCalls.push({ url, init });
    if (fetchFail) return Promise.reject(new Error("offline"));
    return Promise.resolve({ text: async () => '{"ok":true}' });
  });
  vi.stubGlobal("print", () => {});
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  URL.createObjectURL = vi.fn((b: Blob) => {
    blobs.push(b);
    return "blob:report";
  });
  URL.revokeObjectURL = vi.fn();
  HTMLAnchorElement.prototype.click = vi.fn();
});

afterEach(async () => {
  await unmount();
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** يعبّئ إجابة صحيحة لكل فرع عبر التلاعب بالتخزين ثم إعادة التركيب (نمط سريع موثوق). */
function answerEverythingCorrectly() {
  const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.current)!);
  const answers = { ...raw.answers };
  const touched: Record<string, boolean> = {};
  for (const q of QUESTIONS) {
    for (const s of q.subParts) {
      touched[s.id] = true;
      if (s.type === "mcq") answers[s.id] = s.correctIndex!;
      else if (s.type === "match") answers[s.id] = [...s.pairs!];
      else if (s.type === "order") answers[s.id] = [...s.correctOrder!];
      else if (s.type === "classify") answers[s.id] = [...s.correctCategory!];
      else answers[s.id] = s.modelAnswer!;
    }
  }
  const next = { ...raw, answers, touched };
  localStorage.setItem(STORAGE_KEYS.current, JSON.stringify(next));
  return next;
}

describe("سير عمل الطالب", () => {
  it("شاشة الترحيب تحمل اسم الاختبار ومعرّف هذا الاختبار فقط", async () => {
    await mount();
    expect(text()).toContain("Grade 5 Arabic U1 L1");
    expect(text()).toContain("السمكة الذهبية");
    expect(document.querySelector("#student-name")).not.toBeNull();
  });

  it("بدء الاختبار دون اسم يظهر خطأ، ثم الاسم يبدأ الاختبار ويحفظه بمفاتيح معزولة", async () => {
    await mount();
    await click(byText("ابدأ الاختبار"));
    expect(text()).toContain("رجاءً اكتب اسمك الكامل");

    await type(document.querySelector("#student-name") as HTMLInputElement, "سارة");
    await click(byText("ابدأ الاختبار"));
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.current)!);
    expect(saved.studentName).toBe("سارة");
    expect(saved.attemptId).toBeTruthy();
    expect(Object.keys(localStorage).filter((k) => k.startsWith("exam:"))).toEqual([STORAGE_KEYS.current]);
    expect(STORAGE_KEYS.current).toBe("exam:grade-5-arabic-u1-l1:v1");
  });

  it("الإجابة عن سؤال من الواجهة تُحفظ فورًا وتُستعاد بعد إعادة التركيب", async () => {
    await mount();
    await type(document.querySelector("#student-name") as HTMLInputElement, "عمر");
    await click(byText("ابدأ الاختبار"));

    const firstOption = [...document.querySelectorAll('[role="radio"]')][1] as HTMLElement;
    await click(firstOption);
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.current)!);
    expect(saved.answers.q1a).toBe(1);

    await unmount();
    await mount();
    expect(text()).toContain("لديك محاولة محفوظة باسم «عمر»");
    await click(byText("متابعة المحاولة"));
    const again = JSON.parse(localStorage.getItem(STORAGE_KEYS.current)!);
    expect(again.answers.q1a).toBe(1);
  });

  it("مراجعة الإجابات قبل التسليم لا تكشف المفاتيح ولا الشروح", async () => {
    await mount();
    await type(document.querySelector("#student-name") as HTMLInputElement, "ليلى");
    await click(byText("ابدأ الاختبار"));
    answerEverythingCorrectly();
    await unmount();
    await mount();
    await click(byText("متابعة المحاولة"));
    await click(byText("مراجعة الإجابات قبل التسليم"));

    expect(text()).toContain("مراجعة الإجابات");
    expect(text()).toContain("19");
    // لا شرح ولا «الإجابة الصحيحة» قبل التسليم
    expect(text()).not.toContain("التفسير والحل");
    expect(text()).not.toContain("الإجابة الصحيحة");
    expect(document.querySelectorAll("img").length).toBeGreaterThanOrEqual(0);
  });

  it("التسليم ← صفحة النتيجة 100/100 وتفصيل الإجابات والحلول وتوزيع المحاور", async () => {
    await mount();
    await type(document.querySelector("#student-name") as HTMLInputElement, "هبة");
    await click(byText("ابدأ الاختبار"));
    answerEverythingCorrectly();
    await unmount();
    await mount();
    await click(byText("متابعة المحاولة"));
    await click(byText("مراجعة الإجابات قبل التسليم"));
    await click(byText("تأكيد التسليم"));
    await click(byText("نعم، سلّم الآن"));

    await act(async () => {
      await tick(60);
    });
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.current)!);
    expect(saved.submitted).toBe(true);
    expect(saved.result.total).toBe(100);
    expect(text()).toContain("التفسير والحل");
    expect(text()).toContain("توزيع العلامات على محاور الاختبار");
    expect(text()).toContain("القواعد");
    // الإرسال الناجح ظهر بحالته الحقيقية فقط
    expect(text()).toContain("أكّد الخادم استلام النتيجة");
    expect(fetchCalls).toHaveLength(1);
    const body = JSON.parse(fetchCalls[0].init.body as string);
    expect(body.examId).toBe(EXAM_ID);
    expect(body.examTitle).toBe("Grade 5 Arabic U1 L1");
    expect(Object.keys(body)).toHaveLength(12);
  });

  it("تقرير TXT عربي UTF-8 مع BOM ويحوي الاسم والعلامة", async () => {
    await mount();
    await type(document.querySelector("#student-name") as HTMLInputElement, "منى");
    await click(byText("ابدأ الاختبار"));
    answerEverythingCorrectly();
    await unmount();
    await mount();
    await click(byText("متابعة المحاولة"));
    await click(byText("مراجعة الإجابات قبل التسليم"));
    await click(byText("تأكيد التسليم"));
    await click(byText("نعم، سلّم الآن"));
    await act(async () => {
      await tick(40);
    });
    await click(byText("تنزيل تقرير النتيجة (TXT)"));
    expect(blobs).toHaveLength(1);
    // Blob.text() يُزيل BOM تلقائيًا وفق معيار UTF-8 decode، لذا نفحص البايتات مباشرة
    const bytes = new Uint8Array(await blobs[0].arrayBuffer());
    expect([bytes[0], bytes[1], bytes[2]]).toEqual([0xef, 0xbb, 0xbf]);
    const txt = await blobs[0].text();
    expect(txt).toContain("منى");
    expect(txt).toContain("100 من 100");
    expect(txt).toContain("السمكة الذهبية");
    expect(blobs[0].type).toContain("text/plain");
  });

  it("فشل الإرسال يحفظ المحاولة معلّقة، وزر إعادة الإرسال ينجح بنفس attemptId", async () => {
    fetchFail = true;
    await mount();
    await type(document.querySelector("#student-name") as HTMLInputElement, "خالد");
    await click(byText("ابدأ الاختبار"));
    answerEverythingCorrectly();
    await unmount();
    await mount();
    await click(byText("متابعة المحاولة"));
    await click(byText("مراجعة الإجابات قبل التسليم"));
    await click(byText("تأكيد التسليم"));
    await click(byText("نعم، سلّم الآن"));
    // انتظار انتهاء المحاولات الثلاث (الفاصلان 2000 ثم 5000 مُتجاوزان بالمؤقّتات الحقيقية)
    for (let i = 0; i < 40 && !text().includes("تعذّر تأكيد وصول النتيجة"); i++) {
      await act(async () => {
        await tick(400);
      });
    }

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.current)!);
    const key = pendingKey(saved.attemptId);
    expect(key).toBe(`pending:grade-5-arabic-u1-l1:${saved.attemptId}`);
    expect(localStorage.getItem(key)).not.toBeNull();
    expect(text()).toContain("تعذّر تأكيد وصول النتيجة");

    const failedAttemptId = saved.attemptId;
    const before = fetchCalls.length;
    fetchFail = false;
    await click(byText("إعادة إرسال النتيجة"));
    await act(async () => {
      await tick(40);
    });
    expect(fetchCalls.length).toBeGreaterThan(before);
    const resent = JSON.parse(fetchCalls[fetchCalls.length - 1].init.body as string);
    expect(resent.attemptId).toBe(failedAttemptId);
    expect(localStorage.getItem(key)).toBeNull();
  }, 25000);
});

describe("بوابة المعلم", () => {
  it("كلمة المرور الخاطئة تُرفض، والصحيحة somer173 تفتح بنك الأسئلة", async () => {
    window.history.replaceState(null, "", "#teacher");
    await mount();
    expect(text()).toContain("منطقة المعلم");

    const pw = document.querySelector("#teacher-pw") as HTMLInputElement;
    await type(pw, "wrong-pass");
    await click(byText("دخول"));
    expect(text()).toContain("كلمة المرور غير صحيحة");

    await type(pw, TEACHER_PASSWORD);
    await click(byText("دخول"));
    expect(text()).toContain("الأسئلة والحلول");
    expect(text()).toContain("توزيع العلامات");
    expect(text()).toContain("محاولات الطلاب");
    window.history.replaceState(null, "", location.pathname);
  });

  it("المعلم يرى الحلول والتفسيرات والعلامة الكلية 100", async () => {
    window.history.replaceState(null, "", "#teacher");
    await mount();
    await type(document.querySelector("#teacher-pw") as HTMLInputElement, "somer173");
    await click(byText("دخول"));
    const body = text();
    expect(body).toContain("السمكةُ الذهبيةُ أمنيةُ الصيادِ");
    expect(body).toContain("التفسير والحل التفصيلي");
    await click(byText("توزيع العلامات"));
    expect(text()).toContain("المجموع الكلي");
    expect(text()).toContain("100");
    window.history.replaceState(null, "", location.pathname);
  });
});

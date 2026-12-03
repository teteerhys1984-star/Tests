// @vitest-environment jsdom
/**
 * اختبار سير العمل الكامل داخل DOM (jsdom) — Mock Fetch فقط، لا اتصال حقيقي:
 * بدء ← إجابة ← شاشة المراجعة (كشف غير المجاب) ← تأكيد التسليم ← نتيجة 100/100
 * ← إرسال Google Sheets ← فشل ← حفظ معلّق ← إعادة إرسال ← مسح المعلّق.
 *
 * لا يُجرى أي اتصال حقيقي: fetch مُعترَض بالكامل في هذا الملف.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "../App";
import { SHEETS_URL, STORAGE_KEY } from "../config";
import { pendingKey, RETRY_DELAYS_MS } from "./submit";
import { correctAnswers, seedStoredAttempt } from "./test-helpers";
import { TOTAL_ITEMS } from "../data/exam";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let container: HTMLDivElement;

interface NetCall {
  url: string;
  init: RequestInit;
}

let net: NetCall[] = [];
let mode: "ok" | "fail" = "ok";

const norm = (s: string) => s.replace(/\s+/g, " ").trim();

function mockFetch(url: string, init: RequestInit): Promise<{ text(): Promise<string> }> {
  net.push({ url, init });
  if (mode === "fail") return Promise.reject(new Error("offline (mock)"));
  return Promise.resolve({ text: async () => '{"ok":true}' });
}

function findButton(txt: string): HTMLButtonElement | undefined {
  return Array.from(document.querySelectorAll("button")).find((b) =>
    norm(b.textContent || "").includes(txt),
  );
}

function click(el?: HTMLElement | null) {
  expect(el, "button to click").toBeTruthy();
  act(() => {
    (el as HTMLElement).click();
  });
}

async function settle(pred: () => boolean, ms = 4000) {
  await act(async () => {
    const t0 = Date.now();
    while (!pred() && Date.now() - t0 < ms) {
      await new Promise((r) => setTimeout(r, 20));
    }
  });
}

beforeEach(() => {
  vi.useRealTimers();
  net = [];
  mode = "ok";
  vi.stubGlobal("fetch", mockFetch);
  localStorage.clear();
  document.body.innerHTML = '<div id="root"></div>';
  container = document.getElementById("root") as HTMLDivElement;
  // jsdom لا ينفذ التمرير الفعلي
  (window as unknown as { scrollTo: unknown }).scrollTo = () => {};
});

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  root = null;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function mount() {
  act(() => {
    root = createRoot(container);
    root.render(createElement(App));
  });
}

function sendBanner() {
  return document.querySelector("[data-send-status]");
}

describe("student workflow (jsdom, mock fetch)", () => {
  it("start → exam shows no answers/feedback; review gate blocks incomplete submit", async () => {
    mount();
    // شاشة البدء
    expect(document.body.textContent).toContain("اسم الطالب");
    const nameInput = document.getElementById("student-name") as HTMLInputElement;
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value",
      )!.set!;
      setter.call(nameInput, "سارة العلي");
      nameInput.dispatchEvent(new Event("input", { bubbles: true }));
    });
    click(findButton("ابدأ الاختبار"));
    expect(document.body.textContent).toContain("Q01");
    // لا إجابات ولا تصحيحات أثناء الاختبار
    const examText = document.body.textContent || "";
    for (const w of ["الإجابة الصحيحة", "الحل المفصّل", "القاعدة الرياضية", "تأكيد التسليم"]) {
      expect(examText).not.toContain(w);
    }

    // فتح المراجعة مع إجابات ناقصة
    click(findButton("مراجعة وتسليم"));
    expect(document.body.textContent).toContain("المراجعة النهائية قبل التسليم");
    expect(document.body.textContent).toContain("بنود لم تُجب عنها بعد");
    const confirm = findButton("تأكيد التسليم النهائي");
    expect(confirm).toBeTruthy();
    expect((confirm as HTMLButtonElement).disabled).toBe(true);
    // قائمة الناقص تعرض السؤال والفرع
    expect(document.body.textContent).toContain("الفرع أ");

    // العودة إلى الأسئلة تعمل
    click(findButton("العودة إلى الأسئلة"));
    expect(document.body.textContent).toContain("Q01");
  });

  it("perfect attempt → results 100/100 + percentage + grade + Sheets send success", async () => {
    seedStoredAttempt(correctAnswers(), "exam");
    mount();
    expect(document.body.textContent).toContain("Q01");

    click(findButton("مراجعة وتسليم"));
    expect(document.body.textContent).toContain("التسليم جاهز");
    click(findButton("تأكيد التسليم النهائي"));

    // صفحة النتيجة
    const text = () => document.body.textContent || "";
    expect(text()).toContain("RESULT SHEET");
    expect(text()).toContain("ممتاز");
    await settle(() => text().includes("100%"));
    expect(text()).toContain("توزيع العلامات حسب الدروس");

    // الإرسال إلى Google Sheets (mock) — عقد واحد
    expect(net).toHaveLength(1);
    expect(net[0].url).toBe(SHEETS_URL);
    expect(net[0].init.method).toBe("POST");
    expect((net[0].init.headers as Record<string, string>)["Content-Type"]).toBe(
      "text/plain;charset=utf-8",
    );
    const body = JSON.parse(String(net[0].init.body));
    expect(body.examId).toBe("grade-8-algebra-u1-u2");
    expect(body.examTitle).toBe("Grade 8 Algebra U1 and U2");
    expect(body.summary.total).toBe(100);
    expect(body.summary.percentage).toBe(100);
    expect(body.details).toHaveLength(TOTAL_ITEMS);
    expect(body.studentName).toBe("سارة العلي");
    expect(body.reportText).toContain("التقدير: ممتاز");

    await settle(() => sendBanner()?.getAttribute("data-send-status") === "success");
    expect(sendBanner()?.getAttribute("data-send-status")).toBe("success");
    // لا شيء معلّق بعد النجاح
    const pending = Object.keys(localStorage).filter((k) => k.startsWith("pending:"));
    expect(pending).toHaveLength(0);
    // مفتاح الحفظ مستقل بهذا الاختبار
    expect(localStorage.getItem(STORAGE_KEY)).toBeTruthy();
    expect(Object.keys(localStorage).filter((k) => k !== STORAGE_KEY)).toHaveLength(0);
  });

  it("failed send → pending saved → independent resend clears it", async () => {
    vi.useFakeTimers();
    mode = "fail";
    seedStoredAttempt(correctAnswers(), "exam");
    mount();
    click(findButton("مراجعة وتسليم"));
    click(findButton("تأكيد التسليم النهائي"));

    // 3 محاولات بتأخير 2s ثم 5s (زمن وهمي — بلا انتظار حقيقي)
    for (const d of RETRY_DELAYS_MS) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(d + 50);
      });
    }
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });
    expect(net.length).toBe(3);
    const pendingKeys = Object.keys(localStorage).filter((k) =>
      k.startsWith("pending:grade-8-algebra-u1-u2:"),
    );
    expect(pendingKeys).toHaveLength(1);
    expect(sendBanner()?.getAttribute("data-send-status")).toBe("failed");
    expect(document.body.textContent).toContain("ستُعاد تلقائياً");

    // زر إعادة الإرسال المستقل — خادم يعود للعمل
    mode = "ok";
    click(findButton("إعادة الإرسال"));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(sendBanner()?.getAttribute("data-send-status")).toBe("success");
    expect(
      Object.keys(localStorage).filter((k) => k.startsWith("pending:")),
    ).toHaveLength(0);
    // إعادة الإرسال بالحمولة نفسها ومعرّف المحاولة نفسه
    const firstBody = JSON.parse(String(net[0].init.body));
    const lastBody = JSON.parse(String(net[net.length - 1].init.body));
    expect(lastBody.attemptId).toBe(firstBody.attemptId);
    expect(lastBody.attemptId).toBeTruthy();
    vi.useRealTimers();
  });

  it("pending payload from a previous session is resent on load", async () => {
    // حمولة معلّقة من "جلسة سابقة"
    const stored = {
      token: "OLD",
      attemptId: "prev-attempt",
      examId: "grade-8-algebra-u1-u2",
      examTitle: "Grade 8 Algebra U1 and U2",
      studentName: "خالد",
      startAt: new Date(0).toISOString(),
      submitAt: new Date(1000).toISOString(),
      elapsedSec: 1,
      summary: {
        total: 0,
        max: 100,
        percentage: 0,
        gradeLabel: "يحتاج إلى دعم",
        fullQuestions: 0,
        partialQuestions: 0,
        wrongQuestions: 10,
        correctSubparts: 0,
        partialSubparts: 0,
        wrongSubparts: 0,
        unansweredSubparts: TOTAL_ITEMS,
      },
      lessons: [],
      details: [],
      reportText: "تقرير",
    };
    localStorage.setItem(pendingKey("prev-attempt"), JSON.stringify(stored));
    // محاولة جارية محفوظة (شاشة الامتحان)
    seedStoredAttempt({}, "exam");

    mount();
    await settle(() => net.length > 0);
    expect(net).toHaveLength(1);
    const body = JSON.parse(String(net[0].init.body));
    expect(body.attemptId).toBe("prev-attempt");
    expect(localStorage.getItem(pendingKey("prev-attempt"))).toBeNull();
    // الامتحان نفسه لم يتأثر: ما زال في شاشة الأسئلة
    expect(document.body.textContent).toContain("Q01");
  });
});

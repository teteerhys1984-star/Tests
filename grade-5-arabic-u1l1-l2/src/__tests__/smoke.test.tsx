/**
 * فحص دخاني للحزمة النهائية في DOM (jsdom بدل المتصفح — انظر قيد التحقق):
 * يُقلع التطبيق ويرسم شاشة البداية وعنوانها وحقل الاسم وزر البدء، ثم يمرّ
 * بالاختبار حتى شاشة مراجعة الإجابات، ويتحقق من بوابة المعلم. لا يدّعي
 * هذا الفحص معاينة بصرية: هو إقلاع ورسم وتفاعل أساسي فقط.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "../App";
import { EXAM_ID, STORAGE_KEYS } from "../config";
import { DISPLAY_ORDER, QUESTIONS } from "../data/questions";
import { gradeTest } from "../lib/grade";

/** إجابات نموذجية كاملة من بيانات المصدر نفسها. */
function perfectAnswers(): Record<string, any> {
  const answers: Record<string, any> = {};
  for (const id of DISPLAY_ORDER) {
    const q = QUESTIONS[id];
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
    answers[id] = a;
  }
  return answers;
}

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  // كل اختبار يبدأ من بلا تجزئة (/#teacher) وبلا تخزين محفوظ
  try {
    window.history.replaceState(null, "", window.location.pathname);
  } catch {
    /* لا شيء */
  }
  window.localStorage.clear();
  window.sessionStorage.clear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

async function flush() {
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
}

function text(): string {
  return container.textContent ?? "";
}

/** تعيين قيمة حقل مُتحكَم به في React عبر المُعيِّن الأصلي + حدث input. */
function setReactInput(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

function buttonByText(needle: string): HTMLButtonElement | undefined {
  return [...container.querySelectorAll("button")].find((b) =>
    (b.textContent ?? "").includes(needle)
  ) as HTMLButtonElement | undefined;
}

async function click(el: HTMLElement) {
  await act(async () => {
    el.click();
  });
  await flush();
}

async function boot() {
  await act(async () => {
    root.render(createElement(App));
  });
  await flush();
}

async function startExam() {
  const input = container.querySelector("input") as HTMLInputElement;
  await act(async () => {
    setReactInput(input, "زينب");
  });
  await click(buttonByText("ابدئي الاختبار")!);
}

describe("فحص دخاني للتطبيق في DOM", () => {
  it("يُقلع ويعرض شاشة البداية بالعنوان وحقل الاسم وزر البدء", async () => {
    await boot();
    // شاشة البداية كما في المصدر: عنوان الواجهة العام + اسم الوحدة
    expect(document.title).toContain("اختبار اللغة العربية");
    expect(text()).toContain("اختبار اللغة العربية");
    expect(text()).toContain("الوحدة الأولى: الطموح والأسماء");
    expect(container.querySelector("#student-name")).not.toBeNull();
    expect(buttonByText("ابدئي الاختبار")).not.toBeNull();
    expect(buttonByText("منطقة المعلم")).not.toBeNull();
  });

  it("زر البدء معطّل بلا اسم، ويبدأ الاختبار بعد كتابة الاسم", async () => {
    await boot();
    const startBtn = buttonByText("ابدئي الاختبار")!;
    expect((startBtn as HTMLButtonElement).disabled).toBe(true);
    await click(startBtn);
    expect(text()).not.toContain("مراجعة الإجابات قبل التسليم");

    await startExam();
    expect(text()).toContain("زينب");
    expect(text()).toContain("مراجعة الإجابات قبل التسليم");
    expect(text()).toContain("1");
    expect(text()).toContain("8");
  });

  it("زر المراجعة يفتح شاشة المراجعة بلا كشف أي مفتاح أو شرح", async () => {
    await boot();
    await startExam();
    await click(buttonByText("مراجعة الإجابات قبل التسليم")!);
    expect(text()).toContain("راجعي إجاباتكِ يا زينب");
    expect(text()).toContain("لا يُعرض أي تصحيح أو شرح قبل التسليم إطلاقاً");
    expect(text()).not.toContain("الإجابة النموذجية");
    expect(text()).not.toContain("التوضيح النحوي");
  });

  it("بوابة المعلم تُرفض كلمة المرور الخاطئة وتُفتح الصحيحة", async () => {
    await boot();
    await click(buttonByText("منطقة المعلم")!);
    expect(text()).toContain("إدخال كلمة المرور");

    const pwd = container.querySelector(
      'input[type="password"]'
    ) as HTMLInputElement;
    await act(async () => {
      setReactInput(pwd, "خطأ");
    });
    await click(buttonByText("دخول")!);
    expect(text()).toContain("كلمة المرور غير صحيحة");
    expect(text()).not.toContain("تغطية الاختبار");

    await act(async () => {
      setReactInput(pwd, "somer173");
    });
    await click(buttonByText("دخول")!);
    expect(text()).toContain("تغطية الاختبار");
    expect(text()).toContain("24");
  });

  it("استعادة محاولة مسلّمة تفتح صفحة النتيجة وتعرض العلامة وحالة الإرسال", async () => {
    const qs = DISPLAY_ORDER.map((id) => QUESTIONS[id]);
    const answers = perfectAnswers();
    const result = gradeTest(qs, answers);
    const attempt = {
      attemptId: "smoke-done-1",
      studentName: "زينب",
      order: [...DISPLAY_ORDER],
      answers,
      current: 7,
      submitted: true,
      startedAt: Date.now() - 1_500_000,
      submittedAt: Date.now() - 1_400_000,
      result,
    };
    window.localStorage.setItem(STORAGE_KEYS.current, JSON.stringify(attempt));
    // حمولة معلّقة لهذه المحاولة → يظهر زر إعادة الإرسال في بطاقة الحالة
    window.localStorage.setItem(
      `pending:${EXAM_ID}:smoke-done-1`,
      JSON.stringify({ attemptId: "smoke-done-1", examId: EXAM_ID })
    );
    // لا شبكة في هذا الفحص: أي إعادة إرسال تلقائية تُجاب بالرد نفسه فورًا
    vi.stubGlobal(
      "fetch",
      async () => ({ text: async () => '{"ok":true}' }) as Response
    );
    await boot();

    expect(document.title).toContain("النتائج");
    expect(text()).toContain("زينب");
    expect(text()).toContain("100");
    expect(text()).toContain("عدد الإجابات الصحيحة:");
    expect(text()).toContain("عدد الفروع غير المجابة:");
    // بطاقة حالة الإرسال موجودة وتذكر المعرّف
    expect(text()).toContain("smoke-done-1".slice(0, 8));
    expect(text()).toContain("إعادة إرسال النتيجة");
    // تقرير TXT متاح
    expect(buttonByText("تنزيل التقرير (TXT)")).not.toBeNull();
  });
});

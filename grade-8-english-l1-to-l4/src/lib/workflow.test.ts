// @vitest-environment jsdom
/**
 * اختبار سير العمل داخل DOM (jsdom) — Mock Fetch فقط، لا اتصال حقيقي:
 * البداية (اسم + شعبة) ← الاختبار ← المراجعة (تكشف غير المجاب دون إجابات) ←
 * التأكيد ← النتيجة (درجة/نسبة/تقدير/توزيع الدروس) ← إرسال Google Sheets ←
 * زر إعادة الإرسال بنفس attemptId ← الاستعادة بعد التحديث.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act } from "react";
import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "../App";
import { EXAM, TOTAL_MARKS } from "../data/exam";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const PREFIX = "grade-8-english-l1-to-l4:";

let root: Root | null = null;
let container: HTMLDivElement | null = null;
const fetchCalls: { url: string; body: string }[] = [];
let fetchMode: "ok" | "fail" = "ok";

function installFetchMock() {
  const impl = (url: string, init?: RequestInit) => {
    fetchCalls.push({ url: String(url), body: String(init?.body ?? "") });
    if (fetchMode === "fail") return Promise.reject(new Error("offline"));
    return Promise.resolve({ text: () => Promise.resolve('{"ok":true}') });
  };
  (globalThis as Record<string, unknown>).fetch = impl;
  (window as unknown as Record<string, unknown>).fetch = impl;
}

function typeInto(el: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")!.set!;
  act(() => {
    setter.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

function click(el: Element) {
  act(() => {
    (el as HTMLElement).click();
  });
}

function findButton(text: string): HTMLElement {
  const buttons = [...container!.querySelectorAll("button")];
  const b = buttons.find((x) => x.textContent?.includes(text));
  if (!b) throw new Error(`button not found: ${text}`);
  return b as HTMLElement;
}

function findInput(id: string): HTMLInputElement {
  const el = container!.querySelector<HTMLInputElement>(`#${id}`);
  if (!el) throw new Error(`input not found: ${id}`);
  return el;
}

async function renderApp() {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root!.render(createElement(App));
  });
}

const allCorrect: Record<string, string> = {};
for (const q of EXAM) for (const sp of q.subparts) allCorrect[sp.id] = sp.correct;

beforeEach(() => {
  localStorage.clear();
  fetchCalls.length = 0;
  fetchMode = "ok";
  installFetchMock();
  window.scrollTo = () => {};
});

afterEach(async () => {
  await act(async () => {
    root?.unmount();
  });
  root = null;
  container?.remove();
  container = null;
});

describe("welcome screen", () => {
  it("asks for hero name and class and starts only with a name", async () => {
    await renderApp();
    expect(findInput("studentName")).toBeTruthy();
    expect(findInput("studentSection")).toBeTruthy();
    click(findButton("Start Mission"));
    await act(async () => {});
    // بلا اسم: رسالة خطأ والاختبار لا يبدأ
    expect(container!.textContent).toContain("Please type your hero name");
    typeInto(findInput("studentName"), "Sara");
    typeInto(findInput("studentSection"), "8-B");
    click(findButton("Start Mission"));
    await act(async () => {});
    expect(container!.textContent).toContain("Mission 1 of 10");
    expect(localStorage.getItem(`${PREFIX}name`)).toBe("Sara");
    expect(localStorage.getItem(`${PREFIX}section`)).toBe("8-B");
  });
});

describe("review before submit and results", () => {
  it("shows unanswered quests without revealing answers, then submits and reports", async () => {
    await renderApp();
    typeInto(findInput("studentName"), "Omar");
    click(findButton("Start Mission"));
    await act(async () => {});
    click(findButton("Submit Exam"));
    await act(async () => {});
    // شاشة المراجعة
    expect(container!.textContent).toContain("Review Before Submit");
    expect(container!.textContent).toContain("Unanswered");
    expect(container!.textContent).toContain("Quest 1.1");
    expect(container!.textContent).toContain("Quest 10.5");
    // نافذة المراجعة لا تكشف أي إجابة أو تصحيح (الخيارات تبقى في السؤال خلفها كما هي)
    const modal = container!.querySelector("[aria-modal=true]")!;
    expect(modal.textContent).toContain("Unanswered quests (54)");
    expect(modal.textContent).not.toContain("ferry");
    expect(modal.textContent).not.toContain("/s/");
    expect(modal.textContent).not.toContain("innovations");
    // لا شرح ولا تصحيح في أي مكان قبل التسليم
    expect(container!.textContent).not.toContain("A ferry carries");
    expect(container!.textContent).not.toContain("Coach says");
    // زر التأكيد موجود
    const confirmButtons = [...container!.querySelectorAll("button")].filter((b) => b.textContent?.trim() === "Submit Exam");
    expect(confirmButtons.length).toBeGreaterThanOrEqual(1);
    click(confirmButtons[confirmButtons.length - 1]);
    await act(async () => {});
    // النتيجة
    expect(container!.textContent).toContain("Awesome job, Omar!");
    expect(container!.textContent).toContain("0");
    expect(container!.textContent).toContain("Skipped");
    expect(container!.querySelector("[data-testid=grade-label]")!.textContent).toBe("يحتاج إلى دعم");
    // توزيع الدروس
    expect(container!.textContent).toContain("Marks by lesson");
    expect(container!.textContent).toContain("Lesson 1 (Future Plans)");
    expect(container!.textContent).toContain("Lesson 4 (Interesting Destinations)");
    // الإرسال تم إلى العنوان الصحيح
    expect(fetchCalls.length).toBe(1);
    expect(fetchCalls[0].url).toContain("script.google.com");
    await act(async () => {});
    expect(container!.textContent).toContain("was sent to the teacher");
  });

  it("keeps every localStorage key scoped to this EXAM_ID", async () => {
    await renderApp();
    typeInto(findInput("studentName"), "Sara");
    click(findButton("Start Mission"));
    await act(async () => {});
    click(findButton("Submit Exam"));
    await act(async () => {});
    const confirms = [...container!.querySelectorAll("button")].filter((b) => b.textContent?.trim() === "Submit Exam");
    click(confirms[confirms.length - 1]);
    await act(async () => {});
    const keys = Object.keys(localStorage);
    expect(keys.length).toBeGreaterThan(0);
    for (const k of keys) expect(k.startsWith(PREFIX)).toBe(true);
  });
});

describe("restore after refresh", () => {
  it("restores a submitted attempt and shows its results", async () => {
    localStorage.setItem(`${PREFIX}name`, "Sara");
    localStorage.setItem(`${PREFIX}section`, "8-B");
    localStorage.setItem(`${PREFIX}answers`, JSON.stringify(allCorrect));
    localStorage.setItem(`${PREFIX}start`, String(Date.now() - 60000));
    localStorage.setItem(`${PREFIX}submitted`, "1");
    localStorage.setItem(`${PREFIX}timetaken`, "60");
    await renderApp();
    expect(container!.textContent).toContain("Awesome job, Sara!");
    expect(container!.textContent).toContain("Class: 8-B");
    expect(container!.textContent).toContain("100.0%");
    expect(container!.querySelector("[data-testid=grade-label]")!.textContent).toBe("ممتاز");
    // درجة كاملة
    expect(container!.textContent).toContain(`/${TOTAL_MARKS}`);
  });

  it("restores an in-progress attempt and resumes with saved answers", async () => {
    localStorage.setItem(`${PREFIX}name`, "Ali");
    localStorage.setItem(`${PREFIX}answers`, JSON.stringify({ "1.1": "A" }));
    localStorage.setItem(`${PREFIX}start`, String(Date.now() - 30000));
    localStorage.setItem(`${PREFIX}current`, "0");
    await renderApp();
    // زر المتابعة متاح في شاشة البداية
    expect(container!.textContent).toContain("Continue Saved Game");
    click(findButton("Continue Saved Game"));
    await act(async () => {});
    expect(container!.textContent).toContain("Mission 1 of 10");
  });
});

describe("resend button", () => {
  it("resends the same attemptId payload on demand", async () => {
    await renderApp();
    typeInto(findInput("studentName"), "Lina");
    click(findButton("Start Mission"));
    await act(async () => {});
    click(findButton("Submit Exam"));
    await act(async () => {});
    const confirms = [...container!.querySelectorAll("button")].filter((b) => b.textContent?.trim() === "Submit Exam");
    click(confirms[confirms.length - 1]);
    await act(async () => {});
    const firstBody = JSON.parse(fetchCalls[0].body) as { attemptId: string };
    expect(container!.textContent).toContain("Resend Result");
    click(findButton("Resend Result"));
    await act(async () => {});
    expect(fetchCalls.length).toBe(2);
    const secondBody = JSON.parse(fetchCalls[1].body) as { attemptId: string };
    expect(secondBody.attemptId).toBe(firstBody.attemptId);
  });
});

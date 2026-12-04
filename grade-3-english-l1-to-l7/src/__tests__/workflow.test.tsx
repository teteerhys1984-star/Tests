// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { EXAM_ID, SHEETS_URL } from "../config";
import { QUESTIONS } from "../exam/data";
import { STORAGE_KEYS } from "../exam/engine";
import { pendingKey } from "../lib/submit";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let container: HTMLDivElement | null = null;
let fetchCalls: { url: string; init: RequestInit }[] = [];
let fetchReplyMode: "ok" | "fail" = "ok";

const tick = (ms = 25) => new Promise((r) => setTimeout(r, ms));

async function mountApp() {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root!.render(React.createElement(App));
    await tick(30);
  });
}

async function unmountApp() {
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

async function click(el: Element) {
  await act(async () => {
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    await tick(25);
  });
}

async function setInputValue(el: HTMLInputElement, val: string) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")!.set!;
  await act(async () => {
    setter.call(el, val);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    await tick(15);
  });
}

async function setSelectValue(el: HTMLSelectElement, val: string) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value")!.set!;
  await act(async () => {
    setter.call(el, val);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    await tick(15);
  });
}

const btnByText = (txt: string) =>
  [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === txt);

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  fetchCalls = [];
  fetchReplyMode = "ok";

  window.scrollTo = (() => {}) as typeof window.scrollTo;
  window.Element.prototype.scrollIntoView = () => {};
  window.URL.createObjectURL = () => "blob:mock-report";
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = () => {};

  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      fetchCalls.push({ url, init });
      return {
        text: async () =>
          fetchReplyMode === "ok" ? JSON.stringify({ ok: true }) : JSON.stringify({ ok: false }),
      };
    }),
  );
});

afterEach(async () => {
  await unmountApp();
  vi.unstubAllGlobals();
});

describe("end-to-end UI workflow (Welcome -> Exam -> Review -> Submit -> Results -> Teacher)", () => {
  it("completes full-mark exam flow, reviews before submission, sends mock payload, and isolates storage", async () => {
    await mountApp();

    const nameInput = document.querySelector<HTMLInputElement>("#student-name");
    expect(nameInput).not.toBeNull();
    expect(btnByText("Start Exam")?.disabled).toBe(true);

    await setInputValue(nameInput!, "Test Hero");
    expect(btnByText("Start Exam")?.disabled).toBe(false);
    await click(btnByText("Start Exam")!);

    const pills = () => [...document.querySelectorAll('nav[aria-label="Question navigation"] button')];
    expect(pills()).toHaveLength(10);

    for (let qi = 0; qi < QUESTIONS.length; qi++) {
      await click(pills()[qi]);
      const q = QUESTIONS[qi];
      const section = document.querySelector("section")!;
      for (let si = 0; si < q.subs.length; si++) {
        const sub = q.subs[si];
        if (sub.kind === "mcq") {
          const letter = String.fromCharCode(97 + si);
          const group = section.querySelector(`[aria-label="Options for part ${letter})"]`)!;
          const idx = sub.answer.charCodeAt(0) - 65;
          await click(group.querySelectorAll("button")[idx]);
        } else if (sub.kind === "select" || sub.kind === "match") {
          const selects = section.querySelectorAll("select");
          await setSelectValue(selects[si], sub.answer);
        } else {
          const inputs = section.querySelectorAll<HTMLInputElement>('input[type="text"]');
          await setInputValue(inputs[si], sub.answer);
        }
      }
    }

    // Open review modal via Submit Exam button
    await click(btnByText("Submit Exam")!);
    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog!.textContent).toContain("Check your answers, Test Hero");
    expect(dialog!.textContent).toContain("56");
    // Review must not leak explanations
    expect(dialog!.textContent).not.toContain("Cartoons are moving pictures");

    const confirmBtn = document.querySelector('[data-testid="confirm-submit-btn"]')!;
    await click(confirmBtn);

    expect(document.body.textContent).toContain("56 / 56");
    expect(document.body.textContent).toContain("100%");
    expect(document.body.textContent).toContain("Lesson distribution (Lessons 1–7)");
    expect(document.body.textContent).toContain("Your result was sent to your teacher");

    expect(fetchCalls).toHaveLength(1);
    expect(fetchCalls[0].url).toBe(SHEETS_URL);
    const sent = JSON.parse(String(fetchCalls[0].init.body));
    expect(sent.examId).toBe(EXAM_ID);
    expect(sent.summary.total).toBe(56);
    expect(sent.summary.max).toBe(56);

    // Every localStorage key belongs to EXAM_ID
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      expect(k.startsWith(`${EXAM_ID}:`) || k.startsWith(`pending:${EXAM_ID}:`)).toBe(true);
    }
  });

  it("restores in-progress state across reloads and unlocks Teacher Area with somer173", async () => {
    await mountApp();
    await setInputValue(document.querySelector<HTMLInputElement>("#student-name")!, "Omar Restore");
    await click(btnByText("Start Exam")!);

    // Answer Q1 part a and jump to Q4
    const firstGroup = document.querySelector('[aria-label="Options for part a)"]')!;
    await click(firstGroup.querySelectorAll("button")[0]);
    const pills = [...document.querySelectorAll('nav[aria-label="Question navigation"] button')];
    await click(pills[3]);

    expect(localStorage.getItem(STORAGE_KEYS.current)).not.toBeNull();

    // Reload simulation
    await unmountApp();
    await mountApp();

    expect(document.body.textContent).toContain("Welcome back, Omar Restore");
    expect(document.body.textContent).toContain("Question 4 of 10");

    // Submit with unanswered items via review modal
    await click(btnByText("Submit Exam")!);
    const dialog = document.querySelector('[role="dialog"]')!;
    expect(dialog.textContent).toContain("55"); // 55 unanswered
    await click(document.querySelector('[data-testid="confirm-submit-btn"]')!);

    expect(document.body.textContent).toContain("1 / 56");

    // Teacher Area gate
    await click(btnByText("Teacher Area")!);
    const pwInput = document.querySelector<HTMLInputElement>("#teacher-pw")!;
    await setInputValue(pwInput, "wrongpass");
    await click(btnByText("Unlock")!);
    expect(document.body.textContent).toContain("Wrong password");

    await setInputValue(document.querySelector<HTMLInputElement>("#teacher-pw")!, "somer173");
    await click(btnByText("Unlock")!);
    expect(document.body.textContent).toContain("Exam overview & marking criteria");
    expect(document.querySelectorAll(".key-card")).toHaveLength(10);
  });

  it("supports manual Resend Result with the same attemptId when initial delivery fails", async () => {
    fetchReplyMode = "fail";
    await mountApp();
    await setInputValue(document.querySelector<HTMLInputElement>("#student-name")!, "Maya Retry");
    await click(btnByText("Start Exam")!);
    await click(btnByText("Submit Exam")!);

    vi.useFakeTimers();
    try {
      await act(async () => {
        document
          .querySelector('[data-testid="confirm-submit-btn"]')!
          .dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        await vi.advanceTimersByTimeAsync(8000);
      });

      expect(fetchCalls).toHaveLength(3);
      const firstAttemptId = JSON.parse(String(fetchCalls[0].init.body)).attemptId;
      expect(localStorage.getItem(pendingKey(firstAttemptId))).not.toBeNull();
      expect(document.querySelector('[data-send-status="failed"]')).not.toBeNull();

      // Switch mock to succeed and click Resend Result
      fetchReplyMode = "ok";
      const resendBtn = btnByText("Resend Result")!;
      await act(async () => {
        resendBtn.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        await vi.advanceTimersByTimeAsync(200);
      });

      expect(fetchCalls).toHaveLength(4);
      const resentAttemptId = JSON.parse(String(fetchCalls[3].init.body)).attemptId;
      expect(resentAttemptId).toBe(firstAttemptId);
      expect(localStorage.getItem(pendingKey(firstAttemptId))).toBeNull();
      expect(document.querySelector('[data-send-status="success"]')).not.toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});

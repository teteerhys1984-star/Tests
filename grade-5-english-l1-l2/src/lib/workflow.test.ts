// @vitest-environment jsdom
/**
 * End-to-end UI workflow tests in jsdom (Mock Fetch only — zero network calls):
 *   - Student name validation & exam start
 *   - Isolated storage under `grade-5-english-l1-l2:*`
 *   - Save & restore in-progress attempt
 *   - Review modal before submit (shows unanswered parts without leaking answers, jump to part)
 *   - Submit -> Results screen (score, percentage, grade, lesson distribution, explanations)
 *   - Google Sheets background submission & manual Resend with same attemptId on failure
 *   - Teacher gate using `somer173`
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "../App";
import { EXAM_ID } from "../config";
import { EXAM } from "../data/exam";
import { LS_ATTEMPT } from "./storage";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let container: HTMLDivElement | null = null;
const fetchCalls: Array<{ url: string; body: string }> = [];
let fetchMode: "ok" | "fail" = "ok";

function installFetchMock() {
  const impl = (url: string, init?: RequestInit) => {
    fetchCalls.push({ url: String(url), body: String(init?.body ?? "") });
    if (fetchMode === "fail") {
      return Promise.resolve({ text: () => Promise.resolve('{"ok":false}') });
    }
    return Promise.resolve({ text: () => Promise.resolve('{"ok":true}') });
  };
  (globalThis as Record<string, unknown>).fetch = impl;
  (window as unknown as Record<string, unknown>).fetch = impl;
}

function setInputValue(el: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )!.set!;
  act(() => {
    setter.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

function click(el: Element) {
  act(() => {
    (el as HTMLElement).click();
  });
}

function findButton(text: string): HTMLElement {
  const btns = [...container!.querySelectorAll("button")];
  const found = btns.find((b) => b.textContent?.includes(text));
  if (!found) throw new Error(`Button not found: ${text}`);
  return found as HTMLElement;
}

async function renderApp() {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root!.render(createElement(App));
  });
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.location.hash = "";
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

describe("standalone exam UI workflow", () => {
  it("requires student name, saves progress under EXAM_ID, opens review modal, submits, and sends to Mock Sheets", async () => {
    await renderApp();

    // Empty name blocked
    click(findButton("Start Exam"));
    expect(container!.textContent).toContain(
      "Please enter your name to start the exam."
    );

    const nameInput = container!.querySelector<HTMLInputElement>("#nameInput")!;
    setInputValue(nameInput, "Nora Ali");
    click(findButton("Start Exam"));

    expect(container!.textContent).toContain("Question 1 of 10");
    expect(container!.textContent).toContain("Match the school place");

    // Storage keys are isolated by EXAM_ID
    const keys = Array.from({ length: localStorage.length }, (_, i) =>
      localStorage.key(i)!
    );
    expect(keys.length).toBeGreaterThan(0);
    expect(keys.every((k) => k.startsWith(EXAM_ID))).toBe(true);

    // Open Review modal before submitting
    click(findButton("Submit Exam"));
    expect(container!.textContent).toContain("Review Before Submit");
    expect(container!.textContent).toContain("0 / 49 parts answered");
    // Does not leak answers in review
    expect(container!.textContent).not.toContain("grandmother");

    // Jump to Question 5 via review
    click(findButton("Part 5a"));
    expect(container!.textContent).toContain("Question 5 of 10");
    expect(container!.textContent).toContain("المكتبة");

    // Answer 5a
    const vocabInput = container!.querySelector<HTMLInputElement>(
      'input[aria-label="English translation for part a"]'
    )!;
    setInputValue(vocabInput, "library");

    // Reopen review -> 1 / 49 answered -> confirm submit
    click(findButton("Submit Exam"));
    expect(container!.textContent).toContain("1 / 49 parts answered");
    await act(async () => {
      findButton("Confirm & Submit Exam").click();
      await Promise.resolve();
    });

    expect(container!.textContent).toContain("Examination results for");
    expect(container!.textContent).toContain("Nora Ali");
    expect(container!.textContent).toContain("1 / 50");
    expect(container!.textContent).toContain("Lesson 1 – At School");
    expect(container!.textContent).toContain("Lesson 2 – Family");
    expect(container!.textContent).toContain("Result sent to your teacher ✓");
    expect(fetchCalls).toHaveLength(1);
    const sent = JSON.parse(fetchCalls[0].body);
    expect(sent.examId).toBe("grade-5-english-l1-l2");
    expect(sent.studentName).toBe("Nora Ali");
    expect(sent.summary.total).toBe(1);
  });

  it("restores an in-progress attempt on reload", async () => {
    const savedAnswers: Record<string, unknown> = {};
    for (const p of EXAM[1].parts) {
      if (p.type === "mcq") savedAnswers[p.id] = p.answer;
    }
    localStorage.setItem(
      LS_ATTEMPT,
      JSON.stringify({
        attemptId: "restored-123",
        name: "Karim",
        started: true,
        submitted: false,
        elapsed: 45000,
        current: 1,
        answers: savedAnswers,
        startedAt: "2026-12-04T09:00:00.000Z",
      })
    );

    await renderApp();
    expect(container!.textContent).toContain(
      "Your saved attempt has been restored."
    );
    expect(container!.textContent).toContain("Question 2 of 10");
    expect(container!.textContent).toContain("1 of 10 answered");
  });

  it("supports manual Resend Result with the exact same attemptId when initial send fails", async () => {
    fetchMode = "fail";
    // Speed up retry delays for UI test by stubbing setTimeout for 2000/5000ms
    const origSetTimeout = globalThis.setTimeout;
    (globalThis as Record<string, unknown>).setTimeout = (
      fn: TimerHandler,
      ms?: number,
      ...args: unknown[]
    ) => {
      const delay = ms === 2000 || ms === 5000 ? 1 : ms;
      return origSetTimeout(fn, delay, ...args);
    };

    try {
      await renderApp();
      setInputValue(
        container!.querySelector<HTMLInputElement>("#nameInput")!,
        "Hana"
      );
      click(findButton("Start Exam"));
      click(findButton("Submit Exam"));
      await act(async () => {
        findButton("Confirm & Submit Exam").click();
      });
      // Wait for 3 fast retries to settle
      await act(async () => {
        await new Promise((r) => origSetTimeout(r, 30));
      });

      expect(fetchCalls).toHaveLength(3);
      const firstAttemptId = JSON.parse(fetchCalls[0].body).attemptId;
      expect(container!.textContent).toContain("Resend Result");

      // Switch Mock Fetch back to ok and click Resend Result
      fetchMode = "ok";
      await act(async () => {
        findButton("Resend Result").click();
        await new Promise((r) => origSetTimeout(r, 20));
      });

      expect(fetchCalls).toHaveLength(4);
      const resentAttemptId = JSON.parse(fetchCalls[3].body).attemptId;
      expect(resentAttemptId).toBe(firstAttemptId);
      expect(container!.textContent).toContain("Result sent to your teacher ✓");
    } finally {
      globalThis.setTimeout = origSetTimeout;
    }
  });

  it("protects Teacher Area with password somer173", async () => {
    await renderApp();
    click(findButton("Teacher Area"));
    expect(container!.textContent).toContain("Teacher sign-in");

    const tpw = container!.querySelector<HTMLInputElement>("#tpw")!;
    setInputValue(tpw, "wrongpass");
    click(findButton("Unlock"));
    expect(container!.textContent).toContain(
      "Incorrect password. Please try again."
    );

    setInputValue(
      container!.querySelector<HTMLInputElement>("#tpw")!,
      "somer173"
    );
    click(findButton("Unlock"));
    expect(container!.textContent).toContain("Exam overview");
    expect(container!.textContent).toContain("50 marks in total");
  });
});

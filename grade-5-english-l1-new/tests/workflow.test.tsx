// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { EXAM_ID, SHEETS_URL } from "../src/config";

function setInput(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")!.set!;
  setter.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

function buttonByText(container: HTMLElement, text: string) {
  return [...container.querySelectorAll("button")].find((b) => b.textContent?.includes(text));
}

describe("End-to-end UI flow (Start → Exam → Save/Restore → Review → Submit → Sheets → Teacher)", () => {
  it("runs the whole workflow with isolated storage and a single attemptId", async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.scrollTo = () => {};

    const sent: Record<string, unknown>[] = [];
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      expect(url).toBe(SHEETS_URL);
      sent.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
      return { text: async () => JSON.stringify({ ok: true }) };
    });
    vi.stubGlobal("fetch", fetchMock);

    const container = document.createElement("div");
    document.body.appendChild(container);
    let root = createRoot(container);

    try {
      await act(async () => {
        root.render(<App />);
      });

      // 1. Start screen — name is required
      const nameInput = container.querySelector<HTMLInputElement>("#student-name")!;
      expect(nameInput).toBeTruthy();
      await act(async () => {
        setInput(nameInput, "Test Student");
      });
      await act(async () => {
        buttonByText(container, "ابدأ الاختبار")!.click();
      });

      // 2. Exam screen — answer the first question and check isolated storage
      expect(container.textContent).toContain("السؤال 1 من 8");
      const doesBtn = [...container.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("does"),
      )!;
      await act(async () => {
        doesBtn.click();
      });
      const savedKey = `${EXAM_ID}.state.v1`;
      const saved = window.localStorage.getItem(savedKey);
      expect(saved).toBeTruthy();
      expect(JSON.parse(saved!).attemptId).toBeTruthy();
      expect(JSON.parse(saved!).answers["ps-routine#0"]).toBe(1);

      // 3. Remount → progress restored and resumable
      await act(async () => {
        root.unmount();
      });
      root = createRoot(container);
      await act(async () => {
        root.render(<App />);
      });
      expect(buttonByText(container, "متابعة المحاولة المحفوظة")).toBeTruthy();
      await act(async () => {
        buttonByText(container, "متابعة المحاولة المحفوظة")!.click();
      });
      expect(container.textContent).toContain("السؤال 1 من 8");

      // 4. Jump to the last question and open the review screen
      const dots = container.querySelectorAll<HTMLButtonElement>('[aria-label^="السؤال "]');
      expect(dots).toHaveLength(8);
      await act(async () => {
        dots[7].click();
      });
      expect(container.textContent).toContain("السؤال 8 من 8");
      await act(async () => {
        buttonByText(container, "تسليم الاختبار")!.click();
      });
      expect(container.textContent).toContain("مراجعة الإجابات قبل التسليم");
      expect(container.textContent).toContain("إجاباتك حسب ترتيب الأسئلة");

      // 5. Confirm submission → results, grading and Sheets payload
      await act(async () => {
        buttonByText(container, "تأكيد التسليم النهائي")!.click();
      });
      expect(container.textContent).toContain("نتيجة الاختبار");
      expect(container.textContent).toContain("42");
      expect(container.textContent).toContain("تم تأكيد استلام النتيجة لدى المعلّم.");
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(sent[0].examId).toBe(EXAM_ID);
      expect(sent[0].studentName).toBe("Test Student");
      expect(sent[0].attemptId).toBe(JSON.parse(window.localStorage.getItem(savedKey)!).attemptId);
      expect((sent[0].details as unknown[]).length).toBe(21);
      expect((sent[0].summary as { max: number }).max).toBe(42);

      // 6. Results survive a reload (submitted attempt restored)
      await act(async () => {
        root.unmount();
      });
      root = createRoot(container);
      await act(async () => {
        root.render(<App />);
      });
      expect(container.textContent).toContain("نتيجة الاختبار");

      // 7. Teacher gate — wrong password rejected, correct one opens the area
      await act(async () => {
        buttonByText(container, "منطقة المعلم")!.click();
      });
      const pwd = container.querySelector<HTMLInputElement>('input[type="password"]')!;
      await act(async () => {
        setInput(pwd, "wrong-password");
      });
      await act(async () => {
        buttonByText(container, "دخول")!.click();
      });
      expect(container.textContent).toContain("كلمة المرور غير صحيحة");
      await act(async () => {
        setInput(pwd, "somer173");
      });
      await act(async () => {
        buttonByText(container, "دخول")!.click();
      });
      expect(container.textContent).toContain("الأسئلة الثمانية والإجابات النموذجية");
      expect(container.textContent).toContain(`${EXAM_ID} · added 08-12-2026`);
    } finally {
      await act(async () => {
        root.unmount();
      });
      vi.unstubAllGlobals();
      container.remove();
    }
  });
});

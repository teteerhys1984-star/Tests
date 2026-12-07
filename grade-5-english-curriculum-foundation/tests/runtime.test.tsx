// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { EXAM_ID, TEACHER_PASSWORD } from "../src/config";

describe("End-to-end UI flow (Start -> Test -> Save/Restore -> Review -> Submit -> Resend -> Teacher)", () => {
  it("completes the full student and teacher workflow with isolated storage and reused attemptId", async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.scrollTo = () => {};

    const sentBodies: { attemptId: string; examId: string; studentName: string }[] = [];
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      const parsed = JSON.parse(String(init?.body));
      sentBodies.push(parsed);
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

      // 1. Start screen
      const nameInput = container.querySelector<HTMLInputElement>("#student-name")!;
      expect(nameInput).toBeTruthy();
      await act(async () => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")!.set!;
        setter.call(nameInput, "Test Student");
        nameInput.dispatchEvent(new Event("input", { bubbles: true }));
      });

      const startBtn = [...container.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("بدء الاختبار")
      )!;
      await act(async () => {
        startBtn.click();
      });

      // 2. Test screen - answer A1a (library = option B)
      expect(container.textContent).toContain("Question A1");
      const libBtn = [...container.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("library")
      )!;
      await act(async () => {
        libBtn.click();
      });

      // Verify isolated localStorage key saved
      const savedRaw = window.localStorage.getItem(`${EXAM_ID}.state.v1`);
      expect(savedRaw).toBeTruthy();

      // Remount to verify save & restore
      await act(async () => {
        root.unmount();
      });
      root = createRoot(container);
      await act(async () => {
        root.render(<App />);
      });
      expect(container.textContent).toContain("لديك محاولة محفوظة");
      const resumeBtn = [...container.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("متابعة المحاولة")
      )!;
      await act(async () => {
        resumeBtn.click();
      });
      expect(container.textContent).toContain("1 / 38");

      // 3. Open Review before submit
      const reviewBtn = [...container.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("مراجعة وتسليم")
      )!;
      await act(async () => {
        reviewBtn.click();
      });
      expect(container.textContent).toContain("مراجعة الإجابات قبل التسليم");
      expect(container.textContent).toContain("B. library");
      // Answers/solutions must NOT be revealed during review
      expect(container.textContent).not.toContain("Model answer");

      // 4. Confirm final submission
      const confirmBtn = [...container.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("تأكيد التسليم النهائي")
      )!;
      await act(async () => {
        confirmBtn.click();
      });

      expect(container.textContent).toContain("نتيجة الاختبار");
      expect(container.textContent).toContain("تم تأكيد استلام النتيجة لدى المعلّم.");
      expect(sentBodies).toHaveLength(1);
      expect(sentBodies[0].examId).toBe(EXAM_ID);
      expect(sentBodies[0].studentName).toBe("Test Student");
      const firstAttemptId = sentBodies[0].attemptId;

      // 5. Resend button reuses the exact same attemptId
      const resendBtn = [...container.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("إعادة الإرسال")
      )!;
      await act(async () => {
        resendBtn.click();
      });
      expect(sentBodies).toHaveLength(2);
      expect(sentBodies[1].attemptId).toBe(firstAttemptId);

      // 6. Teacher area gate with password somer173
      const newAttemptBtn = [...container.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("محاولة جديدة")
      )!;
      await act(async () => {
        newAttemptBtn.click();
      });
      const teacherBtn = [...container.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("منطقة المعلم")
      )!;
      await act(async () => {
        teacherBtn.click();
      });
      const pwInput = container.querySelector<HTMLInputElement>('input[type="password"]')!;
      await act(async () => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")!.set!;
        setter.call(pwInput, TEACHER_PASSWORD);
        pwInput.dispatchEvent(new Event("input", { bubbles: true }));
      });
      const loginBtn = [...container.querySelectorAll("button")].find(
        (b) => b.textContent?.trim() === "دخول"
      )!;
      await act(async () => {
        loginBtn.click();
      });
      expect(container.textContent).toContain("بنك الأسئلة ومفتاح الإجابة");
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
      vi.unstubAllGlobals();
    }
  });
});

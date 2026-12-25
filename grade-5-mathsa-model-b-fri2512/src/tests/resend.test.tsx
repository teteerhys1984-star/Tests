// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { EXAM_ID } from "../config";
import { sendSubmission } from "../lib/submit";

vi.mock("../lib/submit", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/submit")>();
  return { ...actual, sendSubmission: vi.fn() };
});

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = () => {};
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
  vi.mocked(sendSubmission).mockReset();
});

afterEach(() => cleanup());

describe("إعادة إرسال النتيجة من واجهة النتيجة", () => {
  it("زر إعادة الإرسال يستعمل attemptId نفسه", async () => {
    vi.mocked(sendSubmission).mockResolvedValue("failed");
    render(<App />);
    fireEvent.change(screen.getByLabelText("اسم الطالب"), {
      target: { value: "طالب تجريبي" },
    });
    fireEvent.click(screen.getByRole("button", { name: /ابدأ الاختبار/ }));
    await screen.findByText(/أُجيب عن 0 من 29 سؤالاً/);
    fireEvent.click(screen.getByRole("button", { name: /مراجعة الإجابات/ }));
    fireEvent.click(screen.getByRole("button", { name: "تسليم الاختبار" }));
    const resend = await screen.findByRole("button", {
      name: "إعادة إرسال النتيجة",
    });
    expect(sendSubmission).toHaveBeenCalledTimes(1);
    const first = vi.mocked(sendSubmission).mock.calls[0][0];
    vi.mocked(sendSubmission).mockResolvedValue("success");
    fireEvent.click(resend);
    await waitFor(() => expect(sendSubmission).toHaveBeenCalledTimes(2));
    const second = vi.mocked(sendSubmission).mock.calls[1][0];
    expect(second.examId).toBe(EXAM_ID);
    expect(second.attemptId).toBe(first.attemptId);
  });
});

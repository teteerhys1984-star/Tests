// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { EXAM_ID, STORAGE_KEYS } from "../config";
import { blank } from "../grade";

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = () => {};
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ text: async () => JSON.stringify({ ok: true }) })),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("مسار الطالب الكامل", () => {
  it("الاسم ← الاختبار ← المراجعة ← التسليم ← النتيجة مع إرسال Sheets", async () => {
    const { container } = render(<App />);

    fireEvent.change(screen.getByLabelText("اسم الطالب"), {
      target: { value: "طالب تجريبي" },
    });
    fireEvent.click(screen.getByRole("button", { name: /بدء الاختبار/ }));

    expect(await screen.findByText(/الفروع المُجابة: 0 من 32/)).toBeTruthy();
    const choices = container.querySelectorAll(".choice");
    expect(choices).toHaveLength(4);
    fireEvent.click(choices[2]); // 200 000 000 لفرع القيمة المنزلية
    expect(await screen.findByText(/الفروع المُجابة: 1 من 32/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /مراجعة الإجابات/ }));
    expect(screen.getByText("مراجعة الإجابات قبل التسليم")).toBeTruthy();
    expect(screen.getByText(/السؤال الأول — 1 من 6 مكتمل/)).toBeTruthy();
    expect(screen.getByText(/الفروع المُجابة: 1 من 32/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /تسليم الاختبار/ }));
    expect(await screen.findByText(/نتيجة الاختبار/)).toBeTruthy();
    expect(screen.getByText("2 / 100 · 2%")).toBeTruthy();

    await waitFor(() => {
      const raw = localStorage.getItem(STORAGE_KEYS.attempts);
      expect(raw).toBeTruthy();
      const saved = JSON.parse(raw!)[0];
      expect(saved.name).toBe("طالب تجريبي");
      expect(saved.meta.attemptId).toBeTruthy();
      expect(saved.meta.startAt).toBeTruthy();
    });
    expect(localStorage.getItem(STORAGE_KEYS.draft)).toBeNull();
    expect(localStorage.getItem("draft")).toBeNull();
    expect(localStorage.getItem("attempts")).toBeNull();

    await waitFor(() => expect(vi.mocked(fetch)).toHaveBeenCalled());
    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(String(url)).toContain("script.google.com");
    expect((init as RequestInit).headers).toEqual({
      "Content-Type": "text/plain;charset=utf-8",
    });
    const p = JSON.parse(String((init as RequestInit).body));
    expect(p.examId).toBe(EXAM_ID);
    expect(p.summary.total).toBe(2);
    expect(p.summary.max).toBe(100);
    expect(p.details).toHaveLength(32);
    expect(p.lessons).toHaveLength(10);
  });

  it("يستعيد التقدم المحفوظ بالمفتاح المعزول بعد إعادة التحميل", async () => {
    const draft = blank();
    draft.name = "طالب محفوظ";
    draft.work[0] = { fields: [], choice: 2 };
    localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(draft));
    render(<App />);
    expect(await screen.findByText(/الفروع المُجابة: 1 من 32/)).toBeTruthy();
    expect(screen.getByText("طالب محفوظ")).toBeTruthy();
  });
});

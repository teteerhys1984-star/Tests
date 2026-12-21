// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { EXAM_ID, STORAGE_KEYS } from "../config";
import { blank } from "./fixtures";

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
    fireEvent.click(screen.getByRole("button", { name: /ابدأ الاختبار/ }));

    expect(await screen.findByText(/تمت الإجابة عن 0 من 48/)).toBeTruthy();
    expect(container.querySelector('bdi[dir="ltr"]')).toBeTruthy();
    // رسم السؤال الأول موجود بصرياً في الصفحة
    expect(container.querySelector("svg.diagram")).toBeTruthy();

    // الإجابة عن الفرع أ في السؤال الأول: النتيجة والوحدة فقط (تُعدّ مُجابة)
    const inputs = container.querySelectorAll<HTMLInputElement>(".fields input");
    expect(inputs.length).toBeGreaterThanOrEqual(5);
    fireEvent.change(inputs[3], { target: { value: "4" } });
    fireEvent.change(inputs[4], { target: { value: "cm" } });
    expect(await screen.findByText(/تمت الإجابة عن 1 من 48/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /مراجعة الإجابات/ }));
    expect(screen.getByText("مراجعة الإجابات قبل التسليم")).toBeTruthy();
    expect(screen.getByText(/السؤال 1 — 1 من 4 مكتمل/)).toBeTruthy();
    expect(screen.getByText(/الفروع المُجابة: 1 من 48/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /تسليم الاختبار/ }));
    expect(await screen.findByText(/نتيجة الاختبار/)).toBeTruthy();

    await waitFor(() => {
      const raw = localStorage.getItem(STORAGE_KEYS.attempts);
      expect(raw).toBeTruthy();
      const saved = JSON.parse(raw!)[0];
      expect(saved.name).toBe("طالب تجريبي");
      expect(saved.meta.attemptId).toBeTruthy();
      expect(saved.meta.startAt).toBeTruthy();
      expect(saved.meta.submitAt).toBeTruthy();
    });
    expect(localStorage.getItem("physics8-work")).toBeNull();
    expect(localStorage.getItem("physics8-submissions")).toBeNull();

    await waitFor(() => expect(vi.mocked(fetch)).toHaveBeenCalled());
    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(String(url)).toContain("script.google.com");
    expect((init as RequestInit).headers).toEqual({
      "Content-Type": "text/plain;charset=utf-8",
    });
    const p = JSON.parse(String((init as RequestInit).body));
    expect(p.examId).toBe(EXAM_ID);
    expect(p.summary.max).toBe(100);
    expect(p.details).toHaveLength(48);
    expect(p.lessons).toHaveLength(3);
    expect(p.lessons.reduce((s: number, l: { max: number }) => s + l.max, 0)).toBe(100);
  });

  it("يستعيد التقدم المحفوظ بالمفتاح المعزول بعد إعادة التحميل", async () => {
    const draft = blank();
    draft.name = "طالب محفوظ";
    draft.q = 0;
    draft.b = 0;
    draft.meta = {
      attemptId: "saved-attempt-1",
      startAt: "2026-12-21T08:00:00.000Z",
    };
    draft.work["0-0"] = ["L=F₂/S", "16/4", "16÷4", "4", "cm"];
    localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(draft));
    render(<App />);
    expect(await screen.findByText(/تمت الإجابة عن 1 من 48/)).toBeTruthy();
    expect(screen.getByText("طالب محفوظ")).toBeTruthy();
  });
});

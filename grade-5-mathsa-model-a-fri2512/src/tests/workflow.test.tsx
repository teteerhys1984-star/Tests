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

    expect(await screen.findByText(/أُجيب عن 0 من 29 فرعًا/)).toBeTruthy();
    // اتجاه الصفحة RTL والعناصر الرياضية معزولة LTR
    expect(container.querySelector('bdi[dir="ltr"]')).toBeTruthy();
    const choices = container.querySelectorAll(".choices button");
    expect(choices).toHaveLength(4);
    fireEvent.click(choices[2]); // 7/8 — أكبر من 3/4
    expect(await screen.findByText(/أُجيب عن 1 من 29 فرعًا/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /مراجعة الإجابات/ }));
    expect(screen.getByText("مراجعة الإجابات قبل التسليم")).toBeTruthy();
    expect(screen.getByText(/السؤال الأول — 1 من 6 مكتمل/)).toBeTruthy();
    expect(screen.getByText(/الفروع المُجابة: 1 من 29/)).toBeTruthy();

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
    // لا مفاتيح قديمة غير معزولة
    expect(localStorage.getItem("draft")).toBeNull();
    expect(localStorage.getItem("attempts")).toBeNull();
    expect(localStorage.getItem("g5u2:draft")).toBeNull();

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
    expect(p.details).toHaveLength(29);
    expect(p.lessons).toHaveLength(10);
  });

  it("يستعيد التقدم المحفوظ بالمفتاح المعزول بعد إعادة التحميل", async () => {
    const draft = blank();
    draft.name = "طالب محفوظ";
    draft.w["0:0"] = "7/8";
    localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(draft));
    render(<App />);
    expect(await screen.findByText(/أُجيب عن 1 من 29 فرعًا/)).toBeTruthy();
    expect(screen.getByText("طالب محفوظ")).toBeTruthy();
  });

  it("بوابة المعلم وكلمة المرور somer173 تعمل", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /منطقة المعلّم/ }));
    fireEvent.change(screen.getByLabelText("كلمة المرور"), {
      target: { value: "خطأ" },
    });
    fireEvent.click(screen.getByRole("button", { name: "دخول" }));
    expect(screen.getByRole("alert")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("كلمة المرور"), {
      target: { value: "somer173" },
    });
    fireEvent.click(screen.getByRole("button", { name: "دخول" }));
    expect(await screen.findByText("منطقة المعلّم")).toBeTruthy();
  });
});

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { EXAM_ID, STORAGE_KEYS } from "../config";
import { gradeExam } from "../lib/grade";
import { fullAnswers } from "./fixtures";

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = () => {};
  vi.stubGlobal("fetch", vi.fn(async () => ({ text: async () => JSON.stringify({ ok: true }) })));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("مسار الطالب الكامل", () => {
  it("الاسم ← الاختبار ← المراجعة ← التسليم ← النتيجة", async () => {
    const { container } = render(<App />);

    fireEvent.change(screen.getByLabelText("اسم الطالب"), { target: { value: "طالب تجريبي" } });
    fireEvent.click(screen.getByRole("button", { name: /ابدأ الاختبار/ }));

    expect(await screen.findByText(/تمت الإجابة عن 0 من 30/)).toBeTruthy();
    const choices = container.querySelectorAll(".options button");
    expect(choices.length).toBe(4);
    fireEvent.click(choices[1]!);
    expect(await screen.findByText(/تمت الإجابة عن 1 من 30/)).toBeTruthy();

    // الانتقال إلى آخر فرع لتفعيل زر التسليم
    for (let i = 0; i < 29; i++) {
      fireEvent.click(screen.getByRole("button", { name: /التالي/ }));
    }
    const submit = screen.getByRole("button", { name: /تسليم الاختبار/ }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);

    // زر «أكمل الفروع» يوجه إلى أول فرع ناقص
    fireEvent.click(screen.getByRole("button", { name: /أكمل الفروع الإلزامية المتبقية/ }));
    expect(await screen.findByText(/الفرع 2/)).toBeTruthy();
  });

  it("التسليم بعد إكمال كل الفروع: نتيجة 100 والحمولة الكاملة", async () => {
    localStorage.setItem(
      STORAGE_KEYS.state,
      JSON.stringify({
        name: "طالب تجريبي",
        answers: fullAnswers(),
        phase: "exam",
        idx: 29,
        startAt: "2026-12-21T08:00:00.000Z",
      }),
    );
    render(<App />);

    expect(await screen.findByText(/تمت الإجابة عن 30 من 30/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /تسليم الاختبار/ }));
    expect(await screen.findByText("مراجعة الإجابات قبل التسليم")).toBeTruthy();
    expect(screen.getByText(/جميع الأسئلة والفروع مكتملة/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /^تسليم الاختبار$/ }));
    expect(await screen.findByText(/نتيجة الاختبار · طالب تجريبي/)).toBeTruthy();
    expect(screen.getAllByText("100 / 100").length).toBeGreaterThan(0);

    await waitFor(() => {
      const raw = localStorage.getItem(STORAGE_KEYS.attempts);
      expect(raw).toBeTruthy();
      expect(JSON.parse(raw!)[0].name).toBe("طالب تجريبي");
      expect(JSON.parse(raw!)[0].scores).toHaveLength(30);
    });

    await waitFor(() => expect(vi.mocked(fetch)).toHaveBeenCalled());
    const [url, init] = vi.mocked(fetch).mock.calls[0]!;
    expect(String(url)).toContain("script.google.com");
    expect((init as RequestInit).headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    const payload = JSON.parse(String((init as RequestInit).body));
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.summary.total).toBe(100);
    expect(payload.summary.correctSubparts).toBe(53);
    expect(payload.details).toHaveLength(53);
    expect(payload.lessons.map((l: { max: number }) => l.max)).toEqual([20, 36, 44]);
    expect(payload.reportText).toContain("تقرير النتيجة");
  });

  it("يستعيد التقدم المحفوظ بعد إعادة التحميل", async () => {
    localStorage.setItem(
      STORAGE_KEYS.state,
      JSON.stringify({
        name: "طالب محفوظ",
        answers: { q7f0: "-2/3" },
        phase: "exam",
        idx: 6,
        startAt: "2026-12-21T08:00:00.000Z",
      }),
    );
    render(<App />);
    expect(await screen.findByText(/تمت الإجابة عن 1 من 30/)).toBeTruthy();
    expect(screen.getByText("طالب محفوظ")).toBeTruthy();
    expect((screen.getByLabelText("الإجابة") as HTMLTextAreaElement).value).toBe("-2/3");
  });
});

describe("منطقة المعلم", () => {
  it("كلمة المرور ثم فتح المحاولة وتعديل درجة وحفظها", async () => {
    const answers = fullAnswers();
    const result = gradeExam(answers);
    const attempt = {
      id: "a1",
      name: "طالبة",
      answers,
      scores: result.items.map((r) => r.fields.map((f) => f.earned)),
      startAt: "2026-12-21T08:00:00.000Z",
      submittedAt: "2026-12-21T08:30:00.000Z",
    };
    localStorage.setItem(STORAGE_KEYS.attempts, JSON.stringify([attempt]));

    const { container } = render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /منطقة المعلم/ }));

    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "خطأ" } });
    fireEvent.click(screen.getByRole("button", { name: /تسجيل الدخول/ }));
    expect(await screen.findByText("كلمة المرور غير صحيحة")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "somer173" } });
    fireEvent.click(screen.getByRole("button", { name: /تسجيل الدخول/ }));
    expect(await screen.findByText(/محاولة محفوظة على هذا الجهاز/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /طالبة/ }));
    expect((await screen.findAllByText("100 / 100")).length).toBeGreaterThan(0);

    const select = container.querySelector(".review select") as HTMLSelectElement;
    fireEvent.change(select, { target: { value: "0" } });
    expect((await screen.findAllByText("98 / 100")).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: /حفظ الدرجات/ }));
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.attempts) ?? "[]");
      expect(saved[0].scores[0][0]).toBe(0);
    });
  });
});

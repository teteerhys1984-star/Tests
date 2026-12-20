// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { gradeExam } from "../lib/grade";
import { fullAnswers } from "./fixtures";
import { EXAM_ID, STORAGE_KEYS } from "../config";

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
  it("الاسم ← الاختبار ← المراجعة ← التسليم ← النتيجة", async () => {
    const { container } = render(<App />);

    fireEvent.change(screen.getByLabelText("اسم الطالب"), {
      target: { value: "طالب تجريبي" },
    });
    fireEvent.click(screen.getByRole("button", { name: /ابدأ الاختبار/ }));

    expect(await screen.findByText(/تمت الإجابة عن 0 من 31/)).toBeTruthy();
    const choices = container.querySelectorAll(".choices button");
    expect(choices.length).toBe(4);
    fireEvent.click(choices[1]);
    expect(await screen.findByText(/تمت الإجابة عن 1 من 31/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /مراجعة الإجابات/ }));
    expect(await screen.findByText("مراجعة الإجابات قبل التسليم")).toBeTruthy();
    expect(screen.getByText(/30 غير مكتمل/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /تسليم الاختبار/ }));
    expect(await screen.findByText("نتيجة الاختبار")).toBeTruthy();
    expect(screen.getAllByText(/طالب تجريبي/).length).toBeGreaterThan(0);
    expect(screen.getByText("توزيع العلامات على الدروس")).toBeTruthy();
    expect(screen.getByText("2 / 100 · 2%")).toBeTruthy();

    await waitFor(() => {
      const raw = localStorage.getItem(STORAGE_KEYS.attempts);
      expect(raw).toBeTruthy();
      expect(JSON.parse(raw!)[0].name).toBe("طالب تجريبي");
    });

    await waitFor(() => expect(vi.mocked(fetch)).toHaveBeenCalled());
    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(String(url)).toContain("script.google.com");
    expect((init as RequestInit).headers).toEqual({
      "Content-Type": "text/plain;charset=utf-8",
    });
    const payload = JSON.parse(String((init as RequestInit).body));
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.summary.total).toBe(2);
    expect(payload.details).toHaveLength(51);
  });

  it("يستعيد التقدم المحفوظ بعد إعادة التحميل", async () => {
    localStorage.setItem(
      STORAGE_KEYS.state,
      JSON.stringify({
        name: "طالب محفوظ",
        answers: { q7f0: "5/4" },
        phase: "exam",
        idx: 6,
        startAt: "2026-12-20T08:00:00.000Z",
      }),
    );
    render(<App />);
    expect(await screen.findByText(/تمت الإجابة عن 1 من 31/)).toBeTruthy();
    expect(screen.getByText("طالب محفوظ")).toBeTruthy();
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
      criteria: result.items.map((r) => r.criteria.slice()),
      startAt: "2026-12-20T08:00:00.000Z",
      submittedAt: "2026-12-20T08:30:00.000Z",
    };
    localStorage.setItem(STORAGE_KEYS.attempts, JSON.stringify([attempt]));

    const { container } = render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /منطقة المعلم/ }));

    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "خطأ" } });
    fireEvent.click(screen.getByRole("button", { name: /تسجيل الدخول/ }));
    expect(await screen.findByText("كلمة المرور غير صحيحة")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "somer173" } });
    fireEvent.click(screen.getByRole("button", { name: /تسجيل الدخول/ }));
    expect(await screen.findByText("نتائج الطلاب")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /طالبة/ }));
    expect(await screen.findByText("100 / 100")).toBeTruthy();

    const select = container.querySelector(".rubric select") as HTMLSelectElement;
    fireEvent.change(select, { target: { value: "0" } });
    expect(await screen.findByText("98 / 100 · 98%")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /حفظ المراجعة/ }));
    expect(await screen.findByText(/حُفظت المراجعة/)).toBeTruthy();

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.attempts) ?? "[]");
    expect(saved[0].criteria[0][0]).toBe(0);
  });
});

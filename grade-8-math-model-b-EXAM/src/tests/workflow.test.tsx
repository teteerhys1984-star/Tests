// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { EXAM_ID, STORAGE_KEYS } from "../config";
import { items, TOTAL_FIELDS } from "../data/exam";
import { KEYS, itemMarks } from "../data/keys";
import { fullAnswers, perfectCriteria } from "./fixtures";

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = () => {};
  vi.stubGlobal("fetch", vi.fn(async () => ({ text: async () => JSON.stringify({ ok: true }) })));
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("مسار الطالب الكامل", () => {
  it("الاسم ← الاختبار ← المراجعة ← التسليم ← النتيجة", async () => {
    const { container } = render(<App />);
    fireEvent.change(screen.getByLabelText("اسم الطالب"), { target: { value: "طالب تجريبي" } });
    fireEvent.click(screen.getByRole("button", { name: /ابدأ الاختبار/ }));
    expect(await screen.findByText(new RegExp(`0 من ${items.length}`))).toBeTruthy();
    const choices = container.querySelectorAll(".choices button");
    expect(choices.length).toBe(4);
    fireEvent.click(choices[KEYS[0].correct ?? 0]);
    expect(await screen.findByText(new RegExp(`1 من ${items.length}`))).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /مراجعة الإجابات/ }));
    expect(await screen.findByText("مراجعة الإجابات قبل التسليم")).toBeTruthy();
    expect(screen.getByText(new RegExp(`${items.length - 1} غير مكتمل`))).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /تسليم الاختبار/ }));
    expect(await screen.findByText("نتيجة الاختبار")).toBeTruthy();
    expect(screen.getAllByText(/طالب تجريبي/).length).toBeGreaterThan(0);
    expect(screen.getByText("توزيع العلامات على الأقسام")).toBeTruthy();
    const firstMarks = itemMarks(items[0]);
    await waitFor(() => expect(localStorage.getItem(STORAGE_KEYS.attempts)).toBeTruthy());
    await waitFor(() => expect(vi.mocked(fetch)).toHaveBeenCalled());
    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(String(url)).toContain("script.google.com");
    expect((init as RequestInit).headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    const payload = JSON.parse(String((init as RequestInit).body));
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.summary.total).toBe(firstMarks);
    expect(payload.details).toHaveLength(TOTAL_FIELDS);
  });

  it("يستعيد التقدم المحفوظ بعد إعادة التحميل", async () => {
    localStorage.setItem(STORAGE_KEYS.state, JSON.stringify({
      name: "طالب محفوظ", answers: { q1f0: String(KEYS[0].correct ?? 0) }, phase: "exam", idx: 0,
      startAt: "2026-12-27T08:00:00.000Z",
    }));
    render(<App />);
    expect(await screen.findByText(new RegExp(`1 من ${items.length}`))).toBeTruthy();
    expect(screen.getByText("طالب محفوظ")).toBeTruthy();
  });
});

describe("منطقة المعلم", () => {
  it("كلمة المرور ثم فتح المحاولة وتعديل درجة وحفظها", async () => {
    const answers = fullAnswers();
    const attempt = {
      id: "a1", name: "طالبة", answers, criteria: perfectCriteria(),
      startAt: "2026-12-27T08:00:00.000Z", submittedAt: "2026-12-27T08:30:00.000Z",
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
    fireEvent.click(container.querySelector(".record")!);
    expect((await screen.findAllByText(/600 \/ 600/)).length).toBeGreaterThan(0);
    const select = container.querySelector(".rubric select") as HTMLSelectElement;
    fireEvent.change(select, { target: { value: "0" } });
    await waitFor(() => expect(container.textContent).toContain(`${600 - KEYS[0].weights[0]} / 600`));
    fireEvent.click(screen.getByRole("button", { name: /حفظ المراجعة/ }));
    expect(await screen.findByText(/حُفظت المراجعة/)).toBeTruthy();
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.attempts) ?? "[]");
    expect(saved[0].criteria[0][0]).toBe(0);
  });
});

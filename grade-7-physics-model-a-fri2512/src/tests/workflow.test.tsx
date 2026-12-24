// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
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
  cleanup();
  vi.unstubAllGlobals();
});

describe("مسار الطالب الكامل", () => {
  it("الاسم ← الاختبار ← المراجعة ← التسليم ← النتيجة مع إرسال Sheets", async () => {
    const { container } = render(<App />);

    expect(screen.getByText("15")).toBeTruthy();
    expect(screen.getByText("45")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("اسم الطالب"), {
      target: { value: "طالب تجريبي" },
    });
    fireEvent.click(screen.getByRole("button", { name: /ابدأ الاختبار/ }));

    expect(await screen.findByText(/تمت الإجابة عن 0 من 45/)).toBeTruthy();
    // السؤال الأول بلا رسم؛ الرسم يظهر عند الانتقال للسؤال الثاني
    expect(container.querySelector("svg.diagram")).toBeNull();

    // الإجابة عن أول بند في الفرع أ (اختيار من القائمة)
    const pick = container.querySelector<HTMLSelectElement>("select.pick")!;
    expect(pick).toBeTruthy();
    fireEvent.change(pick, { target: { value: "0" } });
    expect(await screen.findByText(/تمت الإجابة عن 1 من 45/)).toBeTruthy();

    // الانتقال للسؤال الثاني والتحقق من ظهور الرسم
    fireEvent.click(screen.getByRole("button", { name: /السؤال 2، 0 من 3/ }));
    expect(container.querySelector(".diagram.fig7")).toBeTruthy();
    expect(container.querySelector("svg.fig7-svg")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /مراجعة الإجابات/ }));
    expect(screen.getByText("مراجعة الإجابات قبل التسليم")).toBeTruthy();
    expect(screen.getByText(/السؤال 1 — 1 من 3 مكتمل/)).toBeTruthy();
    expect(screen.getByText(/الفروع المُجابة: 1 من 45/)).toBeTruthy();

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
    expect(p.examTitle).toBe("Grade 7 Physics-Model-A-FRI-2512");
    expect(p.summary.max).toBe(100);
    expect(p.details).toHaveLength(45);
    expect(p.lessons).toHaveLength(3);
    expect(p.lessons.reduce((s: number, l: { max: number }) => s + l.max, 0)).toBe(100);
  });

  it("يستعيد التقدم المحفوظ بالمفتاح المعزول بعد إعادة التحميل", async () => {
    const draft = blank();
    draft.name = "طالب محفوظ";
    localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(draft));
    render(<App />);
    expect(await screen.findByText(/تمت الإجابة عن 0 من 45/)).toBeTruthy();
  });

  it("بوابة المعلم بكلمة المرور نفسها وتقرير دليل التصحيح", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /منطقة المعلم/ }));
    const input = screen.getByLabelText("كلمة المرور");
    fireEvent.change(input, { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: "دخول" }));
    expect(screen.getByText("كلمة المرور غير صحيحة")).toBeTruthy();
    fireEvent.change(input, { target: { value: "somer173" } });
    fireEvent.click(screen.getByRole("button", { name: "دخول" }));
    expect(await screen.findByText(/دليل التصحيح • 100 درجة/)).toBeTruthy();
    expect(screen.getByText("السؤال 1")).toBeTruthy();
  });
});

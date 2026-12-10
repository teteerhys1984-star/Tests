import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
import { EXAM_ID, STORAGE_KEYS } from "@/config";

describe("سير العمل في المتصفح", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.location.hash = "";
    Object.defineProperty(window, "scrollTo", { value: vi.fn(), configurable: true });
    vi.stubGlobal("fetch", vi.fn(async () => ({ text: async () => JSON.stringify({ ok: true }) })));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("يحفظ التقدم ويعرض المراجعة والنتيجة دون كشف مفتاح السؤال الخامس في واجهته", async () => {
    render(<App />);
    fireEvent.change(await screen.findByPlaceholderText("اكتب اسمك الكامل"), { target: { value: "طالب تجريبي" } });
    fireEvent.click(screen.getByRole("button", { name: "بدء الاختبار" }));

    const q5Button = await screen.findByRole("button", { name: /السؤال 7:/ });
    fireEvent.click(q5Button);
    expect(screen.getByText("استخرج من النص مصدرين.")).toBeTruthy();
    expect(screen.queryByText(/الوقوف/)).toBeNull();
    expect(screen.queryByText(/التعاون/)).toBeNull();

    fireEvent.change(screen.getByLabelText("استخرج من النص مصدرين."), { target: { value: "الوقوف والتعاون" } });
    await waitFor(() => {
      const raw = localStorage.getItem(STORAGE_KEYS.current);
      expect(raw).toContain("الوقوف والتعاون");
    });

    fireEvent.click(screen.getByRole("button", { name: /مراجعة الإجابات/ }));
    expect(await screen.findByText("مراجعة الإجابات قبل التسليم")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /تسليم الاختبار/ }));

    expect(await screen.findByText("نتيجة الاختبار")).toBeTruthy();
    await waitFor(() => expect(screen.getByText(/تم تأكيد الاستلام من الخادم/)).toBeTruthy());
    expect(localStorage.getItem(STORAGE_KEYS.current)).toBeNull();
    expect(localStorage.getItem(STORAGE_KEYS.result)).toContain("طالب تجريبي");
    expect(STORAGE_KEYS.result).toContain(EXAM_ID);
  });

  it("يفتح بوابة المعلم بكلمة المرور المعتمدة", async () => {
    window.location.hash = "teacher";
    render(<App />);
    expect(await screen.findByText("منطقة المعلم")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: "دخول" }));
    expect(await screen.findByText("كلمة المرور غير صحيحة.")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "somer173" } });
    fireEvent.click(screen.getByRole("button", { name: "دخول" }));
    expect(await screen.findByRole("button", { name: "مفتاح الإجابة" })).toBeTruthy();
  });
});

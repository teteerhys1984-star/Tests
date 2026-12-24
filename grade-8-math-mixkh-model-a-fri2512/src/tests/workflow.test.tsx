// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Page from "@/app/page";
import { EXAM_ID, SHEETS_URL } from "@/config";
import { RETRY_DELAYS_MS } from "@/lib/submit";

describe("مسار الطالب والمعلم والتكامل (Mock Fetch)", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute("lang", "ar");
    document.documentElement.setAttribute("dir", "rtl");
    vi.stubGlobal("scrollTo", vi.fn());
    vi.stubGlobal("fetch", vi.fn(async () => ({ text: async () => '{"ok":true}' })));
    URL.createObjectURL = vi.fn(() => "blob:mock");
    URL.revokeObjectURL = vi.fn();
  });

  it("الغلاف ← الاختبار ← المراجعة ← التسليم ← النتيجة ← بوابة المعلم", async () => {
    render(<Page />);
    expect(screen.getByText("اختبار")).toBeTruthy();
    expect(screen.getByText(/20 سؤالًا/)).toBeTruthy();
    expect(screen.getByText(/74 فرعًا/)).toBeTruthy();
    expect(screen.getByText(/100 درجة/)).toBeTruthy();
    expect(screen.getByText("جميع الأسئلة والفروع إلزامية")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("اسم الطالب"), { target: { value: "طالب تجريبي" } });
    fireEvent.click(screen.getByRole("button", { name: /ابدأ الاختبار/ }));

    // السؤال الأول من الهندسة مع الرسم والنص الأصلي
    expect(screen.getByText(/في الشكل المرافق/)).toBeTruthy();
    expect(document.querySelector("svg.figure")).not.toBeNull();
    expect(document.querySelector('html')?.getAttribute("dir")).toBe("rtl");

    const areas = document.querySelectorAll("textarea");
    expect(areas.length).toBeGreaterThan(0);
    fireEvent.change(areas[0], { target: { value: "4.5" } });
    fireEvent.change(areas[1], { target: { value: "28/3" } });

    // مراجعة الإجابات قبل التسليم
    fireEvent.click(screen.getByRole("button", { name: "مراجعة الإجابات" }));
    expect(screen.getByText("مراجعة الإجابات قبل التسليم")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "تسليم الاختبار" }));
    await waitFor(() => expect(screen.getByText("نتيجة الاختبار")).toBeTruthy());
    expect(screen.getByText("طالب تجريبي")).toBeTruthy();
    expect(screen.getByText("تنزيل التقرير TXT")).toBeTruthy();

    // إرسال Google Sheets بـ Mock Fetch وحمولة العقد المعتمد
    await waitFor(() => expect(screen.getByText("تم إرسال النتيجة بنجاح")).toBeTruthy());
    const fetchMock = globalThis.fetch as ReturnType<typeof vi.fn>;
    expect(fetchMock).toHaveBeenCalled();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(SHEETS_URL);
    expect((init.headers as Record<string, string>)["Content-Type"]).toBe("text/plain;charset=utf-8");
    const body = JSON.parse(String(init.body));
    expect(body.examId).toBe(EXAM_ID);
    expect(body.studentName).toBe("طالب تجريبي");
    expect(body.summary.total).toBe(4); // 2 + 2 للفرعين الأولين، وباقي الفروع دون إجابة
    expect(body.summary.max).toBe(100);
    expect(body.lessons).toEqual([
      { title: "الهندسة", awarded: 4, max: 50 },
      { title: "الجبر", awarded: 0, max: 50 },
    ]);
    expect(body.details).toHaveLength(74);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);

    // بوابة المعلم
    fireEvent.click(screen.getByRole("button", { name: /الرئيسية/ }));
    fireEvent.click(screen.getByRole("button", { name: /منطقة المعلم/ }));
    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: /تسجيل الدخول/ }));
    expect(screen.getByRole("alert").textContent).toBe("كلمة المرور غير صحيحة");

    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "somer173" } });
    fireEvent.click(screen.getByRole("button", { name: /تسجيل الدخول/ }));
    expect(screen.getByText("سجل محاولات الطلاب")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /طالب تجريبي/ }));
    expect(screen.getByText("نتيجة الاختبار")).toBeTruthy();
    expect(screen.getByRole("button", { name: /حفظ المراجعة/ })).toBeTruthy();
  });
});

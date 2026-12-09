import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import App from "../App";
import { EXAM_TITLE, STORAGE_KEYS, TEACHER_PASSWORD } from "../config";
import { pendingKey, type SubmissionPayload } from "../lib/submit";
import { loadAttempts, type AttemptState } from "../lib/storage";

function jsonReply(body: unknown) {
  return { text: async () => JSON.stringify(body) };
}

function startExam(name: string) {
  fireEvent.change(screen.getByPlaceholderText("اكتبي اسمك هنا"), { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: /بدء الاختبار/ }));
}

describe("مسار الاختبار الكامل: حفظ ← مراجعة ← تعديل ← تسليم ← نتائج وإرسال", () => {
  beforeEach(() => {
    localStorage.clear();
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("يعرض هوية الاختبار وبياناته الأساسية وتصميم المصدر في شاشة البداية", () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonReply({ ok: true })));
    render(<App />);
    expect(screen.getByText(EXAM_TITLE)).toBeTruthy();
    expect(screen.getByRole("heading", { name: "رياضيات الصف السابع", level: 1 })).toBeTruthy();
    expect(screen.getByText("دون مؤقت")).toBeTruthy();
    expect(screen.getByRole("button", { name: /بدء الاختبار/ })).toHaveProperty("disabled", true);
    expect(screen.getByText("المهندس سومر شاهين")).toBeTruthy();
  });

  it("يراجع إجابات الطالبة فقط قبل التسليم، ويتيح التعديل، ثم يصحح ويرسل بالـ attemptId نفسه", async () => {
    const sent: SubmissionPayload[] = [];
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      sent.push(JSON.parse(String(init.body)) as SubmissionPayload);
      return jsonReply({ ok: true });
    });
    vi.stubGlobal("fetch", fetchMock);

    const { unmount } = render(<App />);
    startExam("نور الاختبار");

    // السؤال 1: q1a نقطة، q1b اختيار، q1c نقطة
    const partA = document.getElementById("part-q1a")!;
    fireEvent.change(within(partA).getByLabelText("الفاصلة x"), { target: { value: "-3" } });
    fireEvent.change(within(partA).getByLabelText("الترتيب y"), { target: { value: "2" } });
    const partB = document.getElementById("part-q1b")!;
    fireEvent.click(within(partB).getByRole("button", { name: /الربع الرابع/ }));
    const partC = document.getElementById("part-q1c")!;
    fireEvent.change(within(partC).getByLabelText("الفاصلة x"), { target: { value: "-5" } });
    fireEvent.change(within(partC).getByLabelText("الترتيب y"), { target: { value: "0" } });

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.attempt)!) as AttemptState;
      expect(saved.answers.q1a).toEqual({ kind: "point", x: "-3", y: "2" });
      expect(saved.attemptId).toBeTruthy();
    });

    // الانتقال إلى السؤال 2 وإدخال كسر بأرقام عربية
    fireEvent.click(screen.getByRole("button", { name: /التالي/ }));
    const q2aInput = within(document.getElementById("part-q2a")!).getByPlaceholderText("اكتب الناتج");
    fireEvent.change(q2aInput, { target: { value: "١/١٢" } });

    // لا تُسلَّم النتيجة مباشرة من شاشة السؤال: تُفتح المراجعة أولًا.
    fireEvent.click(screen.getByRole("button", { name: /مراجعة الإجابات والتسليم/ }));
    const review = await screen.findByTestId("review-screen");
    expect(sent).toHaveLength(0);
    expect(review.textContent).toContain("مراجعة الإجابات قبل التسليم");
    expect(review.textContent).toContain("إجابتكِ");
    expect(review.textContent).not.toContain("خطوات الحل");
    expect(review.textContent).not.toContain("الإجابة النموذجية");
    expect(review.textContent).not.toContain("التفسير:");
    expect(within(review).queryByText("صحيحة جزئياً")).toBeNull();
    const reviewQ1 = review.querySelector('[data-review-part="q1b"]')!;
    expect(reviewQ1.textContent).toContain("الربع الرابع");
    expect(reviewQ1.textContent).toContain("تمت الإجابة");
    expect(review.querySelector('[data-review-part="q15e"]')!.textContent).toContain("دون إجابة");

    // تعديل q1b إلى إجابة خاطئة عمدًا ثم العودة للمراجعة والتأكيد.
    fireEvent.click(screen.getByRole("button", { name: "تعديل السؤال 1" }));
    await waitFor(() => expect(document.getElementById("part-q1b")).not.toBeNull());
    fireEvent.click(within(document.getElementById("part-q1b")!).getByRole("button", { name: /الربع الأول/ }));
    fireEvent.click(screen.getByRole("button", { name: /مراجعة الإجابات والتسليم/ }));
    await screen.findByTestId("review-screen");
    fireEvent.click(screen.getByRole("button", { name: /تأكيد التسليم وعرض النتيجة/ }));

    await waitFor(() => expect(document.querySelector('[data-send-status="success"]')).not.toBeNull());
    expect(sent).toHaveLength(1);
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.attempt)!) as AttemptState;
    expect(stored.submitted).toBe(true);
    expect(sent[0].attemptId).toBe(stored.attemptId);
    // q1a=2، q1b=0، q1c=1.5، q2a=1.5 → 5/100
    expect(sent[0].summary.total).toBe(5);
    expect(sent[0].summary.max).toBe(100);
    expect(sent[0].summary.correctSubparts).toBe(3);
    expect(sent[0].summary.wrongSubparts).toBe(1);
    expect(sent[0].summary.unansweredSubparts).toBe(62);
    expect(sent[0].lessons[5]).toMatchObject({ awarded: 3.5, max: 5 });

    // توزيع الوحدات والدروس ظاهر في النتائج والحلول التفصيلية تظهر بعد التسليم.
    const breakdown = screen.getByTestId("marks-breakdown");
    expect(breakdown.querySelectorAll("[data-unit-id]")).toHaveLength(4);
    expect(breakdown.querySelector('[data-unit-id="1"]')!.textContent).toContain("40");
    expect(breakdown.textContent).toContain("دون أي احتساب مزدوج");
    fireEvent.click(within(breakdown).getByText(/تفصيل الدروس الستة عشر/));
    expect(breakdown.querySelectorAll("[data-lesson-id]")).toHaveLength(16);
    expect(screen.getByText("الحلول والتصحيح التفصيلي")).toBeTruthy();

    // إعادة التحميل تعرض النتيجة المحفوظة دون تكرار السجل أو إعادة إرسال الناجح.
    unmount();
    render(<App />);
    expect(await screen.findByText("الحلول والتصحيح التفصيلي")).toBeTruthy();
    expect(loadAttempts()).toHaveLength(1);
    expect(loadAttempts()[0].id).toBe(stored.attemptId);
    expect(loadAttempts()[0].sheetsStatus).toBe("success");
    expect(sent).toHaveLength(1);
  }, 20000);

  it("عند تعذر الإرسال يظهر فشل صادق، ويُحفظ pending، وتُعيد اليدوية attemptId نفسه", async () => {
    let online = false;
    const ids: string[] = [];
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body)) as SubmissionPayload;
      ids.push(body.attemptId);
      if (!online) throw new Error("offline");
      return jsonReply({ ok: true });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);
    startExam("هيا التجريبية");
    fireEvent.click(screen.getByRole("button", { name: /مراجعة الإجابات والتسليم/ }));
    await screen.findByTestId("review-screen");
    fireEvent.click(screen.getByRole("button", { name: /تأكيد التسليم وعرض النتيجة/ }));

    await waitFor(() => expect(document.querySelector('[data-send-status="failed"]')).not.toBeNull(), {
      timeout: 12000,
    });
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.attempt)!) as AttemptState;
    const key = pendingKey(saved.attemptId!);
    expect(localStorage.getItem(key)).not.toBeNull();
    expect(ids).toHaveLength(3);
    expect(new Set(ids).size).toBe(1);
    expect(screen.getByText(/لم يصل تأكيد استلام النتيجة بعد/)).toBeTruthy();

    online = true;
    fireEvent.click(screen.getByRole("button", { name: "إعادة إرسال النتيجة" }));
    await waitFor(() => expect(document.querySelector('[data-send-status="success"]')).not.toBeNull());
    expect(ids.at(-1)).toBe(saved.attemptId);
    expect(localStorage.getItem(key)).toBeNull();
    expect(loadAttempts()).toHaveLength(1);
    expect(loadAttempts()[0].sheetsStatus).toBe("success");
  }, 15000);

  it("لا يدّعي نجاحًا بعد انقطاع إرسال سابق (sending بلا pending) ويعيد المحاولة بالمعرّف نفسه", async () => {
    const ids: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        ids.push((JSON.parse(String(init.body)) as SubmissionPayload).attemptId);
        return jsonReply({ duplicate: true });
      }),
    );
    const order = Array.from({ length: 15 }, (_, i) => `q${i + 1}`);
    const answers = { q1a: { kind: "point" as const, x: "-3", y: "2" } };
    const startedAt = "2026-12-09T08:00:00.000Z";
    const submittedAt = "2026-12-09T08:10:00.000Z";
    localStorage.setItem(
      STORAGE_KEYS.attempt,
      JSON.stringify({
        attemptId: "interrupted-1",
        name: "سلمى الانقطاع",
        started: true,
        submitted: true,
        order,
        currentQuestion: 0,
        startedAt,
        submittedAt,
        answers,
      }),
    );
    localStorage.setItem(
      STORAGE_KEYS.attempts,
      JSON.stringify([
        {
          id: "interrupted-1",
          name: "سلمى الانقطاع",
          order,
          answers,
          startedAt,
          submittedAt,
          sheetsStatus: "sending",
        },
      ]),
    );
    render(<App />);
    // يظهر أولًا أنه غير مؤكد، ثم تُعاد المحاولة تلقائيًا ويُقبل duplicate:true ويُحدَّث السجل.
    await waitFor(() => expect(document.querySelector('[data-send-status="success"]')).not.toBeNull());
    expect(ids).toEqual(["interrupted-1"]);
    expect(loadAttempts()[0].sheetsStatus).toBe("success");
  });

  it("يسترجع التقدم غير المسلَّم من التخزين المعزول", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonReply({ ok: true })));
    localStorage.setItem(
      STORAGE_KEYS.attempt,
      JSON.stringify({
        attemptId: "resume-1",
        name: "ميرا",
        started: true,
        submitted: false,
        order: Array.from({ length: 15 }, (_, i) => `q${i + 1}`),
        currentQuestion: 0,
        startedAt: "2026-12-09T08:00:00.000Z",
        answers: { q1b: { kind: "mcq", value: 3 } },
      }),
    );
    render(<App />);
    expect(screen.getByText(/توجد محاولة محفوظة باسم ميرا/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /متابعة المحاولة/ }));
    await waitFor(() => expect(document.getElementById("part-q1b")).not.toBeNull());
    expect(
      within(document.getElementById("part-q1b")!).getByRole("button", { name: /الربع الرابع/ }).getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("بوابة المعلم: ترفض كلمة خاطئة وتفتح بـ somer173 وتعرض فحوصًا ناجحة", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonReply({ ok: true })));
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /منطقة المعلم/ }));
    const password = screen.getByLabelText("كلمة المرور");
    fireEvent.change(password, { target: { value: "wrong-pass" } });
    fireEvent.click(screen.getByRole("button", { name: "دخول" }));
    expect(await screen.findByText("كلمة المرور غير صحيحة.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /تقرير التحقق/ })).toBeNull();

    fireEvent.change(password, { target: { value: TEACHER_PASSWORD } });
    fireEvent.click(screen.getByRole("button", { name: "دخول" }));
    expect(await screen.findByRole("button", { name: /تقرير التحقق/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /تقرير التحقق/ }));
    await waitFor(() => {
      expect(screen.getByText(/توزيع العلامات على الوحدات الأربع/)).toBeTruthy();
      expect(screen.getByText(/مجموع الدروس يساوي العلامة الكلية دون احتساب مزدوج/)).toBeTruthy();
      expect(screen.queryByText("غير ناجح")).toBeNull();
    });
  });
});

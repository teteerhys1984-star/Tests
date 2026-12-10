import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
import { EXAM_ID, PENDING_PREFIX, STORAGE_KEYS, TEACHER_PASSWORD } from "@/config";

function localStorageKeys(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    keys.push(window.localStorage.key(i)!);
  }
  return keys;
}

type FetchMock = ReturnType<typeof makeFetchMock>;
function makeFetchMock() {
  return vi.fn(async (_url: string, _init?: RequestInit) => ({
    text: async () => '{"ok":true}',
  }));
}
let fetchMock: FetchMock;

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.location.hash = "";
  window.scrollTo = vi.fn();
  fetchMock = makeFetchMock();
  (globalThis as { fetch: unknown }).fetch = fetchMock;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("سير عمل الطالب: بدء → حل → تسليم → نتائج", () => {
  it("شاشة البداية والتحقق من الاسم ثم بدء الاختبار بحفظ معزول", async () => {
    render(<App />);
    expect(await screen.findByText("اختبار مادة اللغة العربية – الصف الخامس الأساسي")).toBeTruthy();

    // اسم فارغ
    fireEvent.click(screen.getByRole("button", { name: /بدء الاختبار/ }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(window.localStorage.getItem(STORAGE_KEYS.draft)).toBeNull();

    // اسم قصير جداً
    fireEvent.change(screen.getByLabelText(/اسم الطالب/), { target: { value: "أ" } });
    fireEvent.click(screen.getByRole("button", { name: /بدء الاختبار/ }));
    expect(await screen.findByRole("alert")).toBeTruthy();

    // اسم صحيح
    fireEvent.change(screen.getByLabelText(/اسم الطالب/), { target: { value: "طالب تجريبي" } });
    fireEvent.click(screen.getByRole("button", { name: /بدء الاختبار/ }));

    await screen.findByText(/السؤال 1 من 10/);
    const draftRaw = window.localStorage.getItem(STORAGE_KEYS.draft);
    expect(draftRaw).toBeTruthy();
    const draft = JSON.parse(draftRaw!);
    expect(draft.studentName).toBe("طالب تجريبي");
    expect(draft.attemptId).toBeTruthy();
    expect(draft.startAt).toBeTruthy();
    expect(STORAGE_KEYS.draft).toContain(EXAM_ID);
  });

  it("حفظ الإجابة تلقائياً ثم تسليم وعرض النتيجة والتصحيح", async () => {
    render(<App />);
    fireEvent.change(await screen.findByLabelText(/اسم الطالب/), { target: { value: "طالب تجريبي" } });
    fireEvent.click(screen.getByRole("button", { name: /بدء الاختبار/ }));
    await screen.findByText(/السؤال 1 من 10/);

    // الإجابة عن فرع أ من السؤال 1 (الخيار ب)
    const radios = screen.getAllByRole("radio");
    fireEvent.click(radios[1]);

    await waitFor(() => {
      const draft = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.draft)!);
      expect(draft.answers.q1_a).toBe("ب");
    });

    // مراجعة قبل التسليم: لا يظهر أي تفسير أو إجابة نموذجية
    expect(screen.queryByText(/الإجابة النموذجية/)).toBeNull();
    expect(screen.queryByText(/التفسير/)).toBeNull();

    fireEvent.click(screen.getAllByRole("button", { name: /تسليم الاختبار/ })[0]);

    await screen.findByText("نتيجة اختبار اللغة العربية", {}, { timeout: 5000 });
    await waitFor(() => {
      expect(window.localStorage.getItem(STORAGE_KEYS.draft)).toBeNull();
    });

    const result = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.lastResult)!);
    expect(result.studentName).toBe("طالب تجريبي");
    expect(result.maxScore).toBe(100);
    expect(result.totalScore).toBe(3); // فرع واحد صحيح من 3 علامات
    expect(result.attemptCode).toMatch(/^AR5F2-/);

    // إرسال Google Sheets بعقد المعتمد + مفتاح معلّق معزول
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("script.google.com/macros/s/");
    expect((init.headers as Record<string, string>)["Content-Type"]).toBe(
      "text/plain;charset=utf-8"
    );
    const body = JSON.parse(String(init.body));
    expect(body.examId).toBe(EXAM_ID);
    expect(body.studentName).toBe("طالب تجريبي");
    expect(body.attemptId).toBeTruthy();

    await waitFor(() => {
      const pending = localStorageKeys().filter((k) => k.startsWith(PENDING_PREFIX));
      expect(pending).toHaveLength(0); // نجاح الإرسال يحذف المعلّق
    });
    const payload = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.lastPayload)!);
    expect(payload.details).toHaveLength(36);
    expect(payload.lessons).toHaveLength(3);
  });

  it("إخفاء الإجابة النموذجية قبل التسليم وظهورها بعده", async () => {
    render(<App />);
    fireEvent.change(await screen.findByLabelText(/اسم الطالب/), { target: { value: "طالب تجريبي" } });
    fireEvent.click(screen.getByRole("button", { name: /بدء الاختبار/ }));
    await screen.findByText(/السؤال 1 من 10/);

    // واجهة الطالب تعرض الخيارات فقط
    expect(screen.queryByText(/الإجابة النموذجية/)).toBeNull();
    expect(screen.queryByText(/مفتاح الإجابة/)).toBeNull();

    fireEvent.click(screen.getAllByRole("button", { name: /تسليم الاختبار/ })[0]);

    // بعد التسليم تظهر التفسيرات في شاشة النتائج
    await waitFor(
      () => {
        expect(screen.getAllByText(/التفسير/).length).toBeGreaterThan(0);
      },
      { timeout: 5000 }
    );
    expect(screen.getAllByText(/الإجابة النموذجية/).length).toBeGreaterThan(0);
  });

  it("استعادة التقدم من المسودة عند إعادة الفتح", async () => {
    render(<App />);
    fireEvent.change(await screen.findByLabelText(/اسم الطالب/), { target: { value: "طالب تجريبي" } });
    fireEvent.click(screen.getByRole("button", { name: /بدء الاختبار/ }));
    await screen.findByText(/السؤال 1 من 10/);
    const radios = screen.getAllByRole("radio");
    fireEvent.click(radios[2]);
    await waitFor(() => {
      expect(window.localStorage.getItem(STORAGE_KEYS.draft)).toBeTruthy();
    });
    cleanup();
    window.location.hash = "";

    // فتح جديد: تظهر بطاقة الاستكمال بنفس الاسم والإجابة
    render(<App />);
    expect(await screen.findByText(/توجد محاولة محفوظة للطالب: طالب تجريبي/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /استكمال الاختبار/ }));
    await screen.findByText(/السؤال 1 من 10/);
    const draft = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.draft)!);
    expect(draft.answers.q1_a).toBe("ج");
  });
});

describe("عزل التخزين عن الاختبارات الأخرى", () => {
  it("لا يمسّ مفاتيح أي اختبار آخر عند التسليم", async () => {
    window.localStorage.setItem("exam:grade-5-arabic-u1l1-3-fri:draft:v1", "OLD");
    window.localStorage.setItem("pending:grade-5-arabic-u1l1-3-fri:x", "OLD");
    window.localStorage.setItem("arabic_g5_u1_exam_draft_v1", "OLD");

    render(<App />);
    fireEvent.change(await screen.findByLabelText(/اسم الطالب/), { target: { value: "طالب تجريبي" } });
    fireEvent.click(screen.getByRole("button", { name: /بدء الاختبار/ }));
    await screen.findByText(/السؤال 1 من 10/);
    fireEvent.click(screen.getAllByRole("button", { name: /تسليم الاختبار/ })[0]);
    await waitFor(
      () => {
        expect(window.localStorage.getItem(STORAGE_KEYS.lastResult)).toBeTruthy();
      },
      { timeout: 5000 }
    );

    expect(window.localStorage.getItem("exam:grade-5-arabic-u1l1-3-fri:draft:v1")).toBe("OLD");
    expect(window.localStorage.getItem("pending:grade-5-arabic-u1l1-3-fri:x")).toBe("OLD");
    expect(window.localStorage.getItem("arabic_g5_u1_exam_draft_v1")).toBe("OLD");
  });
});

describe("بوابة المعلم بالآلية المعتمدة", () => {
  async function loginThroughPortal() {
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: /منطقة المعلم/ }));
    await screen.findByText(/الدخول إلى منطقة المعلم/);

    fireEvent.change(screen.getByLabelText(/كلمة المرور/), { target: { value: "WRONG" } });
    fireEvent.click(screen.getByRole("button", { name: /^دخول$/ }));
    await waitFor(() => {
      expect(screen.getByText(/كلمة المرور غير صحيحة./)).toBeTruthy();
    });

    fireEvent.change(screen.getByLabelText(/كلمة المرور/), { target: { value: TEACHER_PASSWORD } });
    fireEvent.click(screen.getByRole("button", { name: /^دخول$/ }));
    await screen.findByText(/مفتاح الإجابة والمراجع/);
  }

  it("رفض كلمة مرور خاطئة ثم قبول المعتمدة وعرض المفتاح", async () => {
    await loginThroughPortal();
    expect(screen.getAllByText(/محاولات الطلاب/).length).toBeGreaterThan(0);
    expect(window.sessionStorage.getItem(STORAGE_KEYS.teacherSession)).toBe("1");
  });

  it("عرض مفتاح الإجابة للمعلم فقط بعد الدخول", async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: /منطقة المعلم/ }));
    await screen.findByText(/الدخول إلى منطقة المعلم/);
    expect(screen.queryByText(/الإجابة النموذجية/)).toBeNull();
    fireEvent.change(screen.getByLabelText(/كلمة المرور/), { target: { value: TEACHER_PASSWORD } });
    fireEvent.click(screen.getByRole("button", { name: /^دخول$/ }));
    await screen.findByText(/مفتاح الإجابة والمراجع/);
    expect((await screen.findAllByText(/الإجابة النموذجية/)).length).toBeGreaterThan(0);
    expect(
      (await screen.findAllByText(/إجابة رسمية معتمدة|إجابة نموذجية مقترحة/)).length
    ).toBeGreaterThan(0);
  });

  it("سجل محاولات الطلاب يعرض المحاولة المحلية بعد التسليم", async () => {
    render(<App />);
    fireEvent.change(await screen.findByLabelText(/اسم الطالب/), { target: { value: "طالب تجريبي" } });
    fireEvent.click(screen.getByRole("button", { name: /بدء الاختبار/ }));
    await screen.findByText(/السؤال 1 من 10/);
    fireEvent.click(screen.getAllByRole("button", { name: /تسليم الاختبار/ })[0]);
    await waitFor(
      () => {
        expect(window.localStorage.getItem(STORAGE_KEYS.lastResult)).toBeTruthy();
      },
      { timeout: 5000 }
    );

    fireEvent.click(screen.getByRole("link", { name: "صفحة البداية" }));
    await screen.findByText("اختبار مادة اللغة العربية – الصف الخامس الأساسي");
    fireEvent.click(screen.getByRole("button", { name: /منطقة المعلم/ }));
    await screen.findByText(/الدخول إلى منطقة المعلم/);
    fireEvent.change(screen.getByLabelText(/كلمة المرور/), { target: { value: TEACHER_PASSWORD } });
    fireEvent.click(screen.getByRole("button", { name: /^دخول$/ }));
    await screen.findByText(/مفتاح الإجابة والمراجع/);

    fireEvent.click(screen.getByRole("button", { name: /محاولات الطلاب/ }));
    await screen.findByText(/طالب تجريبي/);
    expect(screen.getByText(/AR5F2-/)).toBeTruthy();
  });
});

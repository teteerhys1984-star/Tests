import { describe, expect, it } from "vitest";
import { EXAM_ID, SHEETS_URL } from "../config";
import { buildReportText } from "../lib/report";
import {
  buildPayload,
  pendingKey,
  retryPending,
  sendSubmission,
  type FetchLike,
  type StorageLike,
} from "../lib/submit";
import { fullAttempt } from "./fixtures";

class MemStorage implements StorageLike {
  private m = new Map<string, string>();
  get length() {
    return this.m.size;
  }
  key(i: number) {
    return [...this.m.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
}

const okFetch = (bodies: string[]): FetchLike => async (_url, init) => {
  bodies.push(String(init.body ?? ""));
  return { text: async () => JSON.stringify({ ok: true }) };
};

function payload() {
  const a = fullAttempt();
  return buildPayload(a, buildReportText(a));
}

describe("عقد حمولة Google Sheets", () => {
  it("الحقول الأساسية والملخص والدروس والتفاصيل", () => {
    const p = payload();
    expect(Object.keys(p).sort()).toEqual(
      [
        "attemptId",
        "details",
        "elapsedSec",
        "examId",
        "examTitle",
        "lessons",
        "reportText",
        "startAt",
        "studentName",
        "submitAt",
        "summary",
        "token",
      ].sort(),
    );
    expect(p.examId).toBe(EXAM_ID);
    expect(p.examTitle).toBe("Grade 5 MathSa-Model-A-FRI2512");
    expect(p.attemptId).toBe("test-attempt-1");
    expect(p.elapsedSec).toBe(1800);
    expect(p.summary.max).toBe(100);
    expect(p.summary.total).toBe(100);
    expect(p.summary.percentage).toBe(100);
    expect(p.summary.fullQuestions).toBe(9);
    expect(p.summary.correctSubparts).toBe(29);
    // الدروس العشرة المنهجية، ومجموعها 100 بلا احتساب مزدوج
    expect(p.lessons).toHaveLength(10);
    expect(p.lessons.reduce((s, l) => s + l.max, 0)).toBe(100);
    expect(p.lessons[0].title).toContain("الدرس الأول");
    expect(p.details).toHaveLength(29);
    expect(p.details[0]).toMatchObject({
      q: 1,
      label: "1",
      status: "صحيحة",
      awarded: 2,
      marks: 2,
    });
    expect(p.details[0].lessons).toContain("الدرس الرابع");
    expect(p.reportText).toContain("طالب تجريبي");
    expect(p.reportText).toContain("الدرجة النهائية: 100 / 100");
  });

  it("تفاصيل الفروع تذكر الدرس والإجابة الصحيحة", () => {
    const p = payload();
    const d = p.details.find((x) => x.q === 19)!; // سؤال ترتيب المتاحف
    expect(d.qTitle).toBe("السؤال السابع");
    expect(d.lessons).toContain("الدرس الأول");
    expect(d.correctAnswer).toContain("B>A>D>E>C");
    const e = p.details.find((x) => x.q === 24)!; // خطوات حل طول المستطيل
    expect(e.correctAnswer).toContain("30÷2=15");
  });
});

describe("إرسال مع إعادة محاولة", () => {
  it("نجاح أول مرة: ترويسة text/plain وحذف المعلّق", async () => {
    const storage = new MemStorage();
    const bodies: string[] = [];
    const seen: { url: string; ct?: string }[] = [];
    const fetchImpl: FetchLike = async (url, init) => {
      bodies.push(String(init.body ?? ""));
      seen.push({
        url: String(url),
        ct: (init.headers as Record<string, string>)["Content-Type"],
      });
      return { text: async () => JSON.stringify({ ok: true }) };
    };
    const status = await sendSubmission(payload(), { storage, fetchImpl });
    expect(status).toBe("success");
    expect(seen).toHaveLength(1);
    expect(seen[0].url).toBe(SHEETS_URL);
    expect(seen[0].ct).toBe("text/plain;charset=utf-8");
    expect(storage.getItem(pendingKey("test-attempt-1"))).toBeNull();
  });

  it("فشل ثم نجاح بـ duplicate: 3 محاولات بفاصل 2 ثم 5 ثوانٍ والحمولة نفسها", async () => {
    const storage = new MemStorage();
    const bodies: string[] = [];
    const sleeps: number[] = [];
    let n = 0;
    const fetchImpl: FetchLike = async (_u, init) => {
      bodies.push(String(init.body ?? ""));
      n++;
      return {
        text: async () =>
          n < 3 ? "not json" : JSON.stringify({ duplicate: true }),
      };
    };
    const status = await sendSubmission(payload(), {
      storage,
      fetchImpl,
      sleep: async (ms) => {
        sleeps.push(ms);
      },
    });
    expect(status).toBe("success");
    expect(bodies).toHaveLength(3);
    expect(new Set(bodies).size).toBe(1);
    expect(sleeps).toEqual([2000, 5000]);
    expect(JSON.parse(bodies[0]).attemptId).toBe("test-attempt-1");
  });

  it("فشل الكل: حفظ المعلّق بالمفتاح المعزول ثم إعادة إرساله عند الفتح", async () => {
    const storage = new MemStorage();
    const fail: FetchLike = async () => {
      throw new Error("network");
    };
    const status = await sendSubmission(payload(), {
      storage,
      fetchImpl: fail,
      sleep: async () => {},
    });
    expect(status).toBe("failed");
    const key = `pending:${EXAM_ID}:test-attempt-1`;
    expect(storage.getItem(key)).toBeTruthy();

    const bodies: string[] = [];
    const sent = await retryPending({ storage, fetchImpl: okFetch(bodies) });
    expect(sent).toBe(1);
    expect(storage.getItem(key)).toBeNull();
    expect(JSON.parse(bodies[0]).attemptId).toBe("test-attempt-1");
  });

  it("مهلة المحاولة: اتصال معلّق يُعد فشلاً بعد 3 محاولات", async () => {
    const storage = new MemStorage();
    let calls = 0;
    const hanging: FetchLike = () => {
      calls++;
      return new Promise(() => {});
    };
    const status = await sendSubmission(payload(), {
      storage,
      fetchImpl: hanging,
      sleep: async () => {},
      timeoutMs: 15,
    });
    expect(status).toBe("failed");
    expect(calls).toBe(3);
  });

  it("لا تتداخل المعلّقات مع اختبارات أخرى", async () => {
    const storage = new MemStorage();
    storage.setItem(
      "pending:another-exam:xyz",
      JSON.stringify({ examId: "another-exam", attemptId: "xyz" }),
    );
    const bodies: string[] = [];
    const sent = await retryPending({ storage, fetchImpl: okFetch(bodies) });
    expect(sent).toBe(0);
    expect(bodies).toHaveLength(0);
    expect(storage.getItem("pending:another-exam:xyz")).toBeTruthy();
  });
});

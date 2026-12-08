import { describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, TEACHER_PASSWORD } from "../src/config";
import {
  LESSON_LABEL,
  QUESTIONS,
  TOTAL_MARKS,
  marksOf,
  type Part,
} from "../src/data/exam";
import {
  buildReport,
  gradeExam,
  isCorrectText,
  normalize,
  type AnswerMap,
} from "../src/lib/core";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  PENDING_PREFIX as SUBMIT_PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  newAttemptId,
  pendingKey,
  retryPending,
  sendWithRetry,
  type StorageLike,
  type SubmissionPayload,
} from "../src/lib/submit";

/**
 * اختبارات المصدر والتصحيح والإرسال لاختبار Grade 8 ChemistryL1-3.
 * كل الإرسال هنا يستعمل fetch وهمياً (Mock Fetch) ولا يصل إلى Google Sheets.
 */

/* ───────────────────────── helpers ───────────────────────── */

const ALL_PARTS: Part[] = QUESTIONS.flatMap((q) => q.parts);

function modelAnswers(): AnswerMap {
  const a: AnswerMap = {};
  ALL_PARTS.forEach((p) => {
    if (p.kind === "mcq") a[p.id] = { kind: "mcq", value: p.answer ?? null };
    else if (p.kind === "tf")
      a[p.id] = {
        kind: "tf",
        judgment: p.isTrue ? "true" : "false",
        correction: p.correctionAnswer ?? null,
      };
    else if (p.kind === "fill")
      a[p.id] = { kind: "fill", values: p.blanks!.map((b) => b.accept[0]) };
    else
      a[p.id] = { kind: "match", values: p.rows!.map((r) => r.answer) };
  });
  return a;
}

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(i: number) {
    return [...this.map.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, v);
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
}

type Call = { url: string; init: RequestInit };

function mockFetch(replies: string[], calls: Call[] = []) {
  let i = 0;
  const fn = (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const body = replies[Math.min(i, replies.length - 1)];
    i += 1;
    return Promise.resolve({ text: () => Promise.resolve(body) });
  };
  return { fn, calls };
}

const META = {
  attemptId: "attempt-test-1",
  studentName: "طالب تجريبي",
  startedAt: Date.UTC(2026, 11, 8, 9, 0, 0),
  submittedAt: Date.UTC(2026, 11, 8, 9, 12, 30),
};

/* ───────────────────────── المصدر ───────────────────────── */

describe("Source content fidelity (8th-Chemistry-L1-3)", () => {
  it("keeps the ten main questions in the original source order", () => {
    expect(QUESTIONS.map((q) => q.id)).toEqual([
      "Q1",
      "Q2",
      "Q3",
      "Q4",
      "Q5",
      "Q6",
      "Q7",
      "Q8",
      "Q9",
      "Q10",
    ]);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(10);
  });

  it("keeps all 41 marked sub-parts with their original distribution", () => {
    expect(QUESTIONS.map((q) => q.parts.length)).toEqual([4, 4, 4, 4, 5, 3, 5, 4, 4, 4]);
    expect(ALL_PARTS).toHaveLength(41);
    // Marks of the fill-in and matching sub-parts come from their blanks/rows.
    expect(ALL_PARTS.filter((p) => p.kind === "fill")).toHaveLength(12);
    expect(ALL_PARTS.filter((p) => p.kind === "mcq")).toHaveLength(20);
    expect(ALL_PARTS.filter((p) => p.kind === "tf")).toHaveLength(8);
    expect(ALL_PARTS.filter((p) => p.kind === "match")).toHaveLength(1);
  });

  it("keeps the source's actual total of 100 marks (verified, not assumed)", () => {
    expect(TOTAL_MARKS).toBe(100);
    expect(QUESTIONS.reduce((s, q) => s + q.parts.reduce((a, p) => a + marksOf(p), 0), 0)).toBe(100);
    expect(
      QUESTIONS.map((q) => q.parts.reduce((s, p) => s + marksOf(p), 0)),
    ).toEqual([10, 8, 10, 10, 12, 8, 12, 10, 10, 10]);
  });

  it("covers lessons 1–3 with the source lesson tags", () => {
    const marksByLesson: Record<string, number> = { "1": 0, "2": 0, "3": 0 };
    ALL_PARTS.forEach((p) => {
      String(p.lesson)
        .split("+")
        .forEach((l) => {
          marksByLesson[l.trim()] += marksOf(p);
        });
    });
    expect(marksByLesson).toEqual({ "1": 42, "2": 33, "3": 35 });
    expect(marksByLesson["1"] + marksByLesson["2"] + marksByLesson["3"]).toBe(110);
    expect(Object.keys(LESSON_LABEL)).toEqual(["1", "2", "3", "1+2", "2+3", "1+3"]);
    // Shared (combined) questions are tagged with two lessons but counted once below.
    expect(ALL_PARTS.filter((p) => String(p.lesson).includes("+"))).toHaveLength(4);
  });

  it("never double-counts shared questions in the overall total", () => {
    const perLesson = (["1", "2", "3"] as const).map((l) =>
      ALL_PARTS.filter((p) => String(p.lesson).includes(l)).reduce(
        (s, p) => s + marksOf(p),
        0,
      ),
    );
    const shared = ALL_PARTS.filter((p) => String(p.lesson).includes("+")).reduce(
      (s, p) => s + marksOf(p),
      0,
    );
    // مجموع الدروس أكبر من العلامة الكلية بمقدار الأسئلة المشتركة بالضبط.
    expect(perLesson.reduce((a, b) => a + b, 0) - TOTAL_MARKS).toBe(shared);
  });

  it("keeps one valid correct answer for every sub-part", () => {
    ALL_PARTS.forEach((p) => {
      expect(p.explain.trim().length).toBeGreaterThan(10);
      expect(p.ref.trim().length).toBeGreaterThan(0);
      if (p.kind === "mcq") {
        expect(p.choices?.map((c) => c.key)).toEqual(["A", "B", "C", "D"]);
        expect(p.choices?.some((c) => c.key === p.answer)).toBe(true);
      }
      if (p.kind === "fill") {
        p.blanks?.forEach((b) => {
          expect(b.accept.length).toBeGreaterThan(0);
          expect(b.accept[0].trim()).not.toBe("");
        });
      }
      if (p.kind === "tf") {
        expect(typeof p.isTrue).toBe("boolean");
        if (!p.isTrue) {
          expect(p.correctionOptions?.length).toBe(3);
          expect(p.correctionOptions).toContain(p.correctionAnswer);
        }
      }
      if (p.kind === "match") {
        p.rows?.forEach((r) => {
          expect(r.options).toHaveLength(4);
          expect(r.options).toContain(r.answer);
        });
      }
    });
  });

  it("documents the two confirmed spelling corrections and keeps no answer hints", () => {
    expect(QUESTIONS[0].stem).toContain("اعتماداً على ما درسته");
    expect(QUESTIONS[0].stem).not.toContain("اعتمداً");
    expect(QUESTIONS[2].parts[0].prompt).toContain("مكوِّنةً");
    const raw = JSON.stringify(QUESTIONS);
    expect(raw).not.toMatch(/تلميح|hint/i);
  });

  it("uses the requested identity without colliding with existing exams", () => {
    expect(EXAM_ID).toBe("grade-8-chemistry-l1-3");
    expect(EXAM_TITLE).toBe("Grade 8 ChemistryL1-3");
    expect(TEACHER_PASSWORD).toBe("somer173");
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(pendingKey("x")).toBe(`pending:${EXAM_ID}:x`);
  });
});

/* ───────────────────────── التصحيح ───────────────────────── */

describe("Grading", () => {
  it("awards the full source total for all-model answers", () => {
    const r = gradeExam("طالب", modelAnswers());
    expect(r.max).toBe(100);
    expect(r.earned).toBe(100);
    expect(r.percent).toBe(100);
    expect(r.blankCount).toBe(0);
    expect(r.correctCount + r.wrongCount + r.blankCount).toBe(41);
  });

  it("awards nothing for empty answers and reports them as blank", () => {
    const r = gradeExam("طالب", {});
    expect(r.earned).toBe(0);
    expect(r.blankCount).toBe(41);
    expect(r.wrongCount).toBe(0);
  });

  it("normalises Arabic orthography, digits and spaces", () => {
    expect(normalize(" ١٨ ")).toBe("18");
    expect(normalize("أكسيد الكالسيوم")).toBe(normalize("اكسيد الكالسيوم"));
    expect(isCorrectText(" +2 ", ["2+", "+2"])).toBe(true);
    expect(isCorrectText("صفر", ["0", "صفر"])).toBe(true);
    expect(isCorrectText("", ["0"])).toBe(false);
  });

  it("grades a false judgement together with its correction", () => {
    const tf = ALL_PARTS.find((p) => p.id === "Q1-d")!;
    const answers: AnswerMap = {
      "Q1-d": {
        kind: "tf",
        judgment: "false",
        correction: tf.correctionAnswer ?? null,
      },
    };
    expect(gradeExam("طالب", answers).questions[0].parts[3].earned).toBe(2);
    const wrong = gradeExam("طالب", {
      "Q1-d": { kind: "tf", judgment: "true", correction: null },
    });
    expect(wrong.questions[0].parts[3].earned).toBe(0);
  });

  it("grades the matching sub-part row by row", () => {
    const match = ALL_PARTS.find((p) => p.kind === "match")!;
    const answers: AnswerMap = {
      [match.id]: { kind: "match", values: match.rows!.map((r) => r.answer) },
    };
    expect(gradeExam("طالب", answers).questions[5].parts[0].earned).toBe(4);
  });

  it("writes a TXT report that contains every question and the source total", () => {
    const report = buildReport(gradeExam("طالب تجريبي", modelAnswers()));
    QUESTIONS.forEach((q) => expect(report).toContain(`السؤال ${Number(q.id.slice(1))}`));
    expect(report).toContain("100");
    expect(report).toContain("طالب تجريبي");
    expect(report).not.toContain("$\\mathrm");
  });
});

/* ───────────────────────── الإرسال ───────────────────────── */

describe("Google Sheets contract", () => {
  it("builds the agreed payload fields and the same numbers as the report", () => {
    const result = gradeExam("طالب تجريبي", modelAnswers());
    const payload = buildPayload(META, result);
    expect(Object.keys(payload).sort()).toEqual(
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
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.attemptId).toBe(META.attemptId);
    expect(payload.elapsedSec).toBe(750);
    expect(payload.summary.max).toBe(100);
    expect(payload.summary.total).toBe(100);
    expect(payload.summary.percentage).toBe(100);
    expect(payload.summary.correctSubparts).toBe(41);
    expect(payload.summary.gradeLabel).toBe("ممتاز");
    expect(payload.lessons).toHaveLength(3);
    expect(payload.lessons.reduce((s, l) => s + l.max, 0)).toBeGreaterThan(100);
    expect(payload.details).toHaveLength(41);
    expect(payload.details[0]).toEqual(
      expect.objectContaining({ q: 1, awarded: 3, marks: 3, status: "إجابة صحيحة" }),
    );
    expect(payload.reportText).toBe(buildReport(result));
  });

  it("posts text/plain;charset=utf-8 to the agreed endpoint", async () => {
    const { fn, calls } = mockFetch([JSON.stringify({ ok: true })]);
    const storage = new MemoryStorage();
    const payload = buildPayload(META, gradeExam("طالب", modelAnswers()));
    const ok = await sendWithRetry(payload, { fetchImpl: fn, storage, sleep: async () => {} });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].init.method).toBe("POST");
    expect((calls[0].init.headers as Record<string, string>)["Content-Type"]).toBe(
      "text/plain;charset=utf-8",
    );
    expect(JSON.parse(String(calls[0].init.body))).toMatchObject({
      token: expect.any(String),
      attemptId: META.attemptId,
      examId: EXAM_ID,
    });
    expect(await storage.getItem(pendingKey(META.attemptId))).toBeNull();
    expect(await storage.getItem(`sent:${EXAM_ID}:${META.attemptId}`)).not.toBeNull();
  });

  it("retries three times with 2s then 5s delays and keeps the payload pending on failure", async () => {
    const { fn, calls } = mockFetch(["network error", "not json", ""]);
    const storage = new MemoryStorage();
    const sleeps: number[] = [];
    const payload = buildPayload(META, gradeExam("طالب", modelAnswers()));
    const ok = await sendWithRetry(payload, {
      fetchImpl: fn,
      storage,
      sleep: async (ms) => {
        sleeps.push(ms);
      },
    });
    expect(ok).toBe(false);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(calls).toHaveLength(3);
    expect(sleeps).toEqual([2000, 5000]);
    const stored = await storage.getItem(pendingKey(META.attemptId));
    expect(stored).not.toBeNull();
    expect(JSON.parse(stored!)).toMatchObject({ attemptId: META.attemptId });
  });

  it("treats duplicate:true as an accepted delivery", async () => {
    const { fn } = mockFetch([JSON.stringify({ duplicate: true })]);
    const storage = new MemoryStorage();
    const payload = buildPayload(META, gradeExam("طالب", modelAnswers()));
    expect(await sendWithRetry(payload, { fetchImpl: fn, storage, sleep: async () => {} })).toBe(true);
  });

  it("resends pending payloads with the same attemptId and only for this exam", async () => {
    const storage = new MemoryStorage();
    const mine = buildPayload(META, gradeExam("طالب", modelAnswers()));
    storage.setItem(SUBMIT_PENDING_PREFIX + mine.attemptId, JSON.stringify(mine));
    storage.setItem("pending:other-exam:abc", JSON.stringify({ attemptId: "abc" }));
    const { fn, calls } = mockFetch([JSON.stringify({ ok: true })]);
    const sent = await retryPending({ fetchImpl: fn, storage, sleep: async () => {} });
    expect(sent).toBe(1);
    expect(calls).toHaveLength(1);
    const body = JSON.parse(String(calls[0].init.body)) as SubmissionPayload;
    expect(body.attemptId).toBe(META.attemptId);
    expect(storage.getItem(pendingKey(META.attemptId))).toBeNull();
    expect(storage.getItem("pending:other-exam:abc")).not.toBeNull();
  });

  it("generates a unique attempt id", () => {
    const a = newAttemptId();
    const b = newAttemptId();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThan(8);
  });
});

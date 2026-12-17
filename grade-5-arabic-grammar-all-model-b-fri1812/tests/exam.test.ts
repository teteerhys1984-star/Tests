import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
import {
  evaluateBranch,
  evaluateQuiz,
  getAnswerLabel,
  getCorrectAnswerLabel,
  questions,
  type Answers,
  type QuizBranch,
} from "../src/quizData";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  gradeLabel,
  lessonTotals,
  newAttemptId,
  pendingKey,
  retryPending,
  sendWithRetry,
  type StorageLike,
} from "../src/lib/submit";

const ALL_BRANCHES: { q: number; b: QuizBranch; bi: number }[] = questions.flatMap(
  (q, qi) => q.branches.map((b, bi) => ({ q: qi + 1, b, bi }))
);

function perfectAnswerOf(b: QuizBranch): Answers[string] {
  switch (b.type) {
    case "choice":
    case "select":
    case "wordPick":
      return b.correct;
    case "structured":
      return Object.fromEntries(b.fields.map((f) => [f.id, f.correct]));
    case "matching":
      return Object.fromEntries(b.rows.map((r) => [r.id, r.correct]));
    case "reorder":
      return [...b.correctOrder];
  }
}

function allPerfect(): Answers {
  const out: Answers = {};
  for (const { b } of ALL_BRANCHES) out[b.id] = perfectAnswerOf(b);
  return out;
}

function makeMemoryStorage(): StorageLike & Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    key(i: number) {
      return [...map.keys()][i] ?? null;
    },
    getItem(k: string) {
      return map.has(k) ? map.get(k)! : null;
    },
    setItem(k: string, v: string) {
      map.set(k, String(v));
    },
    removeItem(k: string) {
      map.delete(k);
    },
  };
}

describe("بنية الاختبار ومفاتيح التصحيح", () => {
  it("يضم 15 سؤالاً و45 فرعاً ومجموع العلامات الفعلي 90", () => {
    expect(questions).toHaveLength(15);
    expect(ALL_BRANCHES).toHaveLength(45);
    questions.forEach((q, qi) => {
      expect(q.id).toBe(`q${qi + 1}`);
      expect(q.branches).toHaveLength(3);
      expect(q.sources.length).toBeGreaterThan(0);
      q.branches.forEach((b) => expect(b.maxPoints).toBe(2));
    });
    const res = evaluateQuiz(allPerfect());
    expect(res.maxPoints).toBe(90);
    expect(res.score).toBe(90);
    expect(res.percentage).toBe(100);
    expect(res.correct).toBe(45);
    expect(res.totalBranches).toBe(45);
  });

  it("كل فرع سليم البنية وخياراته فريدة وإجابته النموذجية موجودة وله شرح", () => {
    const ids = new Set<string>();
    for (const { b } of ALL_BRANCHES) {
      expect(ids.has(b.id)).toBe(false);
      ids.add(b.id);
      expect(b.prompt.trim().length).toBeGreaterThan(0);
      expect(b.explanation.trim().length).toBeGreaterThan(0);
      expect(b.maxPoints).toBe(2);

      if (b.type === "choice" || b.type === "select" || b.type === "wordPick") {
        expect(b.options.map((o) => o.value)).toContain(b.correct);
        expect(new Set(b.options.map((o) => o.value)).size).toBe(b.options.length);
      } else if (b.type === "structured") {
        expect(b.fields.length).toBeGreaterThan(0);
        const sum = b.fields.reduce((s, f) => s + f.points, 0);
        expect(sum).toBeCloseTo(2, 5);
        for (const f of b.fields) {
          expect(f.options.map((o) => o.value)).toContain(f.correct);
          expect(new Set(f.options.map((o) => o.value)).size).toBe(f.options.length);
        }
      } else if (b.type === "matching") {
        expect(b.rows.length).toBeGreaterThan(0);
        const sum = b.rows.reduce((s, r) => s + r.points, 0);
        expect(sum).toBeCloseTo(2, 5);
        for (const r of b.rows) {
          expect(r.options.map((o) => o.value)).toContain(r.correct);
          expect(new Set(r.options.map((o) => o.value)).size).toBe(r.options.length);
        }
      } else if (b.type === "reorder") {
        expect([...b.initialOrder].sort()).toEqual([...b.correctOrder].sort());
        expect(b.initialOrder.join()).not.toBe(b.correctOrder.join());
        expect(b.items.map((i) => i.id).sort()).toEqual([...b.correctOrder].sort());
      }
    }
  });

  it("التصحيح الجزئي يعمل في الفروع المركبة والترتيب", () => {
    const structured = ALL_BRANCHES.find(({ b }) => b.type === "structured")!.b;
    if (structured.type !== "structured") throw new Error("unreachable");
    const half: Record<string, string> = {};
    half[structured.fields[0].id] = structured.fields[0].correct;
    const r = evaluateBranch(structured, half);
    expect(r.answered).toBe(true);
    expect(r.score).toBeGreaterThan(0);
    expect(r.score).toBeLessThan(2);
    expect(r.status).toBe("partial");

    const reorder = ALL_BRANCHES.find(({ b }) => b.type === "reorder")!.b;
    if (reorder.type !== "reorder") throw new Error("unreachable");
    const rr = evaluateBranch(reorder, [...reorder.correctOrder]);
    expect(rr.score).toBe(2);
    expect(rr.status).toBe("correct");
    const empty = evaluateBranch(reorder, undefined);
    expect(empty.status).toBe("unanswered");
  });

  it("تسميات الإجابات تعمل لجميع الأنواع", () => {
    for (const { b } of ALL_BRANCHES) {
      const perfect = perfectAnswerOf(b);
      expect(getAnswerLabel(b, perfect).length).toBeGreaterThan(0);
      expect(getCorrectAnswerLabel(b).length).toBeGreaterThan(0);
      expect(getAnswerLabel(b, undefined)).toBe("غير مجابة");
    }
  });
});

describe("التقدير اللفظي", () => {
  it("يطبق العتبات المعتمدة", () => {
    expect(gradeLabel(100)).toBe("ممتاز");
    expect(gradeLabel(95)).toBe("ممتاز");
    expect(gradeLabel(94.9)).toBe("جيد جداً");
    expect(gradeLabel(85)).toBe("جيد جداً");
    expect(gradeLabel(75)).toBe("جيد");
    expect(gradeLabel(65)).toBe("مقبول");
    expect(gradeLabel(50)).toBe("ضعيف");
    expect(gradeLabel(49.9)).toBe("يحتاج إلى دعم");
    expect(gradeLabel(0)).toBe("يحتاج إلى دعم");
  });
});

describe("حمولة Google Sheets", () => {
  const startAt = new Date("2026-12-17T10:00:00.000Z");
  const submitAt = new Date("2026-12-17T10:05:30.000Z");

  it("الحقول الـ 12 بالترتيب المعتمد وبنية summary/lessons/details", () => {
    const payload = buildPayload({
      attemptId: "attempt-1",
      studentName: "طالبة تجريبية",
      startAt,
      submitAt,
      answers: allPerfect(),
      reportText: "report",
    });
    expect(Object.keys(payload)).toEqual([
      "token",
      "attemptId",
      "examId",
      "examTitle",
      "studentName",
      "startAt",
      "submitAt",
      "elapsedSec",
      "summary",
      "lessons",
      "details",
      "reportText",
    ]);
    expect(payload.token).toBe(SHEETS_TOKEN);
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examTitle).toBe(EXAM_TITLE);
    expect(payload.elapsedSec).toBe(330);
    expect(Object.keys(payload.summary)).toEqual([
      "total",
      "max",
      "percentage",
      "gradeLabel",
      "fullQuestions",
      "partialQuestions",
      "wrongQuestions",
      "correctSubparts",
      "partialSubparts",
      "wrongSubparts",
      "unansweredSubparts",
    ]);
    expect(payload.summary.max).toBe(90);
    expect(payload.summary.total).toBe(90);
    expect(payload.details).toHaveLength(45);
    expect(payload.lessons.length).toBeGreaterThan(0);
    expect(payload.lessons.every((l) => l.max > 0)).toBe(true);
    const lt = lessonTotals(allPerfect());
    expect(lt).toEqual(payload.lessons);
  });

  it("ثوابت الإرسال: 30 ثانية و3 محاولات بفاصل 2 ثم 5 ثوانٍ", () => {
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(MAX_ATTEMPTS).toBe(3);
    expect([...RETRY_DELAYS_MS]).toEqual([2000, 5000]);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(pendingKey("x")).toBe(`pending:${EXAM_ID}:x`);
    expect(SHEETS_URL).toContain("script.google.com");
    expect(newAttemptId().length).toBeGreaterThan(0);
  });

  it("الإرسال عبر Mock Fetch: نجاح، فشل مع حفظ المعلّق، وإعادة الإرسال بنفس attemptId", async () => {
    const storage = makeMemoryStorage();
    const payload = buildPayload({
      attemptId: "attempt-2",
      studentName: "طالبة تجريبية",
      startAt,
      submitAt,
      answers: allPerfect(),
      reportText: "report",
    });

    // نجاح
    const okFetch = async () => ({ text: async () => JSON.stringify({ ok: true }) });
    expect(await sendWithRetry(payload, { fetchImpl: okFetch, storage, sleep: async () => {} })).toBe(true);
    expect(storage.getItem(pendingKey("attempt-2"))).toBeNull();

    // فشل: 3 محاولات ثم حفظ المعلّق
    let calls = 0;
    const failFetch = async () => {
      calls++;
      throw new Error("network");
    };
    expect(await sendWithRetry(payload, { fetchImpl: failFetch, storage, sleep: async () => {} })).toBe(false);
    expect(calls).toBe(3);
    expect(storage.getItem(pendingKey("attempt-2"))).not.toBeNull();

    // إعادة الإرسال التلقائية بنفس attemptId
    calls = 0;
    const seen: string[] = [];
    const retryFetch = async (_url: string, init: RequestInit) => {
      calls++;
      seen.push(String(init.body));
      return { text: async () => JSON.stringify({ ok: true }) };
    };
    const sent = await retryPending({ fetchImpl: retryFetch, storage, sleep: async () => {} });
    expect(sent).toBe(1);
    expect(calls).toBe(1);
    expect(JSON.parse(seen[0]).attemptId).toBe("attempt-2");
    expect(storage.getItem(pendingKey("attempt-2"))).toBeNull();

    // duplicate:true يُعدّ نجاحاً
    const dupFetch = async () => ({ text: async () => JSON.stringify({ duplicate: true }) });
    expect(await sendWithRetry(payload, { fetchImpl: dupFetch, storage, sleep: async () => {} })).toBe(true);

    // ردّ غير JSON يُعدّ فشلاً
    const badFetch = async () => ({ text: async () => "not json" });
    expect(await sendWithRetry(payload, { fetchImpl: badFetch, storage, sleep: async () => {} })).toBe(false);
  });
});

describe("عزل التخزين وعدم التسريب", () => {
  it("مفاتيح التخزين معزولة بـ EXAM_ID", () => {
    const app = fs.readFileSync(path.join(process.cwd(), "src/App.tsx"), "utf8");
    expect(app).toContain("exam:${EXAM_ID}:session");
    expect(app).toContain("exam:${EXAM_ID}:attempts");
    expect(app).toContain("exam:${EXAM_ID}:muted");
    expect(app).toContain("last-status:${EXAM_ID}");
    expect(app).not.toContain("arabic-grade5-grammar-session-v1");
    expect(app).not.toContain("arabic-grade5-grammar-attempts-v1");
  });

  it("لا تلميحات ولا تسريب للإجابات قبل التسليم", () => {
    const app = fs.readFileSync(path.join(process.cwd(), "src/App.tsx"), "utf8");
    const data = fs.readFileSync(path.join(process.cwd(), "src/quizData.ts"), "utf8");
    expect(app.toLowerCase()).not.toContain("hint");
    expect(data.toLowerCase()).not.toContain("hint");
    // شاشة المراجعة تعرض إجابات الطالبة فقط: لا getCorrectAnswerLabel ولا explanation داخل ReviewScreen
    const reviewStart = app.indexOf("function ReviewScreen");
    const reviewEnd = app.indexOf("function SendBanner");
    const reviewBody = app.slice(reviewStart, reviewEnd);
    expect(reviewBody).not.toContain("getCorrectAnswerLabel");
    expect(reviewBody).not.toContain("explanation");
    expect(reviewBody).not.toContain("getRubric");
    // TestScreen لا يعرض الشرح
    const testStart = app.indexOf("function TestScreen");
    const testEnd = app.indexOf("function TeacherLogin");
    expect(app.slice(testStart, testEnd)).not.toContain("explanation");
  });

  it("بوابة المعلم بكلمة المرور المعتمدة وRTL في index.html", () => {
    const app = fs.readFileSync(path.join(process.cwd(), "src/App.tsx"), "utf8");
    expect(app).toContain('TEACHER_PASSWORD = "somer173"');
    const html = fs.readFileSync(path.join(process.cwd(), "index.html"), "utf8");
    expect(html).toContain('lang="ar"');
    expect(html).toContain('dir="rtl"');
  });
});

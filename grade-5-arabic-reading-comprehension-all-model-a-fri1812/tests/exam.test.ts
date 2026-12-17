/**
 * اختبارات الاختبار الكاملة:
 *  · بنية الأسئلة والعلامات الحقيقية من المصدر (100) والتصحيح الجزئي
 *  · أمانة النصوص: الأبيات حرفياً من curriculum.json + إصلاحات التشكيل المؤكدة
 *  · عزل التخزين المحلي بمفاتيح EXAM_ID
 *  · عقد Google Sheets (حقول الحمولة، الترويسة، إعادة المحاولات، pending، إعادة الإرسال)
 *  · غياب أي تلميح قبل التسليم وبقاء البدائل بعد التسليم
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
import { QUESTIONS, TOTAL_MARKS } from "../src/data/questions";
import { gradeExam, gradeLabel, norm } from "../src/lib/grade";
import { SLUG, hemis, lessonTitle } from "../src/lib/author";
import { buildReport } from "../src/lib/render";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  lessonTotals,
  newAttemptId,
  pendingKey,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
  type SubmissionPayload,
} from "../src/lib/submit";
import type { Answers, Branch, Line, Seg } from "../src/lib/types";

const brs = QUESTIONS.flatMap((q) => q.branches);

/** إجابات كاملة صحيحة (مع مراعاة تبادلية فراغات المجموعات) */
function fullAnswers(): Answers {
  const full: Answers = {};
  const cnt: Record<string, number> = {};
  for (const b of brs) {
    full[b.id] = b.blanks.map((x) => {
      if (!x.group) return x.answers[0];
      const k = (cnt[x.group] = (cnt[x.group] ?? -1) + 1);
      return x.answers[k];
    });
  }
  return full;
}

/* ------------------------------------------------------------------ */
/* بنية الاختبار والعلامات                                              */
/* ------------------------------------------------------------------ */

describe("بنية الاختبار", () => {
  it("15 سؤالاً × 3 فروع = 45 فرعاً مرتّبة 1..45", () => {
    expect(QUESTIONS.length).toBe(15);
    expect(QUESTIONS.every((q) => q.branches.length === 3)).toBe(true);
    expect(brs.length).toBe(45);
    expect(new Set(brs.map((b) => b.id)).size).toBe(45);
    expect(brs.every((b, i) => b.id === i + 1)).toBe(true);
  });

  it("كل الوحدات الثلاث خمسة أسئلة والنصوص الثمانية ممثّلة", () => {
    for (const u of [1, 2, 3]) expect(QUESTIONS.filter((q) => q.unit === u).length).toBe(5);
    const slugs = new Set(QUESTIONS.map((q) => q.slug));
    expect(slugs.size).toBe(Object.keys(SLUG).length);
    expect([...slugs].sort()).toEqual(Object.values(SLUG).sort());
  });

  it("مجموع العلامات = 100 من المصدر (لا افتراض)", () => {
    expect(TOTAL_MARKS).toBe(100);
    expect(brs.every((b) => b.marks > 0)).toBe(true);
    const perQ = QUESTIONS.map((q) => q.branches.reduce((s, b) => s + b.marks, 0));
    expect(perQ.reduce((s, x) => s + x, 0)).toBe(100);
    // توزيع المصدر المعتمد لكل سؤال
    const expected = [
      [2, 2, 3], [2, 2, 2], [3, 3, 2], [2, 3, 2], [3, 3, 2],
      [2, 2, 2], [2, 2, 3], [2, 2, 2], [2, 2, 2], [2, 3, 2],
      [2, 2, 2], [2, 2, 2], [3, 3, 2], [2, 2, 2], [2, 2, 2],
    ];
    expect(perQ).toEqual(expected.map((x) => x.reduce((s, y) => s + y, 0)));
    QUESTIONS.forEach((q, i) => expect(q.branches.map((b) => b.marks)).toEqual(expected[i]));
  });

  it("لا خيار مكرر والإجابة داخل الخيارات", () => {
    for (const b of brs) {
      for (const bl of b.blanks) {
        if (bl.kind === "text") continue;
        expect(bl.options).toBeDefined();
        expect(bl.options!).toContain(bl.answers[0]);
        expect(new Set(bl.options!).size).toBe(bl.options!.length);
      }
    }
  });
});

/* ------------------------------------------------------------------ */
/* التصحيح                                                             */
/* ------------------------------------------------------------------ */

describe("التصحيح", () => {
  it("الإجابات النموذجية الكاملة = 100 و45 فرعاً صحيحاً", () => {
    const r = gradeExam(QUESTIONS, fullAnswers());
    expect(r.total).toBe(100);
    expect(r.max).toBe(100);
    expect(r.counts.correct).toBe(45);
    expect(r.percent).toBe(100);
  });

  it("بلا إجابات = 0 وكل الفروع غير مجابة", () => {
    const r = gradeExam(QUESTIONS, {});
    expect(r.total).toBe(0);
    expect(r.counts.empty).toBe(45);
  });

  it("علامة جزئية: فراغ واحد صحيح من فرع بثلاثة فراغات", () => {
    const full = fullAnswers();
    const target = brs.find((b) => b.blanks.length === 3 && !b.blanks.some((x) => x.group))!;
    const wrong = [...full[target.id]];
    wrong[1] = "إجابة خاطئة تمامًا";
    const r = gradeExam(QUESTIONS, { ...full, [target.id]: wrong });
    expect(r.branches[target.id].status).toBe("partial");
    const w = target.marks / 3;
    expect(r.branches[target.id].earned).toBeCloseTo(target.marks - w, 5);
    expect(r.total).toBeCloseTo(100 - w, 5);
    expect(r.counts.partial).toBe(1);
    expect(r.counts.correct).toBe(44);
  });

  it("فراغات المجموعات تبادلية الترتيب", () => {
    const full = fullAnswers();
    const gb = brs.find((b) => b.blanks.filter((x) => x.group).length >= 2)!;
    const gi = gb.blanks.map((x, i) => (x.group ? i : -1)).filter((i) => i >= 0);
    const vals = [...full[gb.id]];
    const t = vals[gi[0]];
    vals[gi[0]] = vals[gi[gi.length - 1]];
    vals[gi[gi.length - 1]] = t;
    const r = gradeExam(QUESTIONS, { ...full, [gb.id]: vals });
    expect(r.total).toBe(100);
    expect(r.branches[gb.id].status).toBe("correct");
  });

  it("الحفظ يتسامح مع التشكيل وشكل الهمزة", () => {
    const full = fullAnswers();
    const memo = brs.filter((b) => b.memo);
    expect(memo.length).toBeGreaterThanOrEqual(2);
    const mv = full[memo[0].id].map((x) => x.replace(/[\u064B-\u0652]/g, ""));
    expect(gradeExam(QUESTIONS, { ...full, [memo[0].id]: mv }).total).toBe(100);
    // تطبيع الهمزة والألف والتاء المربوطة والياء المقصورة في الفراغات النصية
    const tb = brs.find((b) => b.blanks.some((x) => x.kind === "text"))!;
    const tv = [...full[tb.id]];
    const ti = tb.blanks.findIndex((x) => x.kind === "text");
    tv[ti] = tv[ti]
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/أ/g, "ا");
    expect(gradeExam(QUESTIONS, { ...full, [tb.id]: tv }).total).toBe(100);
    expect(norm("مؤسسة")).toBe(norm("موسسه"));
    expect(norm("مدرسة")).toBe(norm("مدرسه"));
  });

  it("التقدير: ≥95 ممتاز و<50 يحتاج إلى دعم", () => {
    expect(gradeLabel(97)).toBe("ممتاز");
    expect(gradeLabel(85)).toBe("جيد جداً");
    expect(gradeLabel(74)).toBe("مقبول");
    expect(gradeLabel(49)).toBe("يحتاج إلى دعم");
  });

  it("مجموع دروس التصحيح = المجموع الكلي", () => {
    const full = fullAnswers();
    const res = gradeExam(QUESTIONS, full);
    const totals = lessonTotals(res);
    expect(totals.length).toBe(8);
    expect(totals.reduce((s, l) => s + l.awarded, 0)).toBeCloseTo(res.total, 5);
    expect(totals.reduce((s, l) => s + l.max, 0)).toBe(res.max);
  });
});

/* ------------------------------------------------------------------ */
/* أمانة النصوص                                                        */
/* ------------------------------------------------------------------ */

describe("أمانة النصوص المصدرية", () => {
  const src = readFileSync("src/data/questions.ts", "utf8");
  const flat = readFileSync("src/content/curriculum.json", "utf8");

  it("كل الأبيات المعروضة مطابقة حرفياً لأبيات المصدر", () => {
    const versesByRaw = new Map<string, string>();
    for (const slug of Object.values(SLUG)) {
      for (let o = 1; o <= 10; o++) {
        try {
          const [a, c] = hemis(slug, o);
          versesByRaw.set(norm(`${a} ${c}`), `${lessonTitle(slug)}#${o}`);
        } catch {
          /* البيت غير موجود */
        }
      }
    }
    const allLines: [Branch | null, Line][] = [];
    QUESTIONS.forEach((q) => {
      q.stem.forEach((l) => allLines.push([null, l]));
      q.branches.forEach((b) => b.lines.forEach((l) => allLines.push([b, l])));
    });
    let count = 0;
    for (const [b, l] of allLines) {
      if (l.t !== "v") continue;
      count++;
      const bb = b ?? ({ blanks: [] } as unknown) as Branch;
      const txt = `${segs(l.h[0], bb)} ${segs(l.h[1], bb)}`;
      expect(versesByRaw.has(norm(txt)), `بيت غير مطابق: ${txt}`).toBe(true);
    }
    expect(count).toBeGreaterThan(0);
  });

  it("لا كلمات ممنوعة (إعراب/إملاء/اشرح…) في نصوص الفروع", () => {
    const forb = ["إعراب", "اعرب", "أعرب", "إملاء", "همزة", "اشرح", "فسّر", "علّل", "ما رأيك", "تحدث عن", "وضّح بأسلوبك", "الاستراحة"];
    for (const b of brs) {
      const t = b.lines.map((l) => lineText(l, b)).join(" ");
      for (const f of forb) expect(t.includes(f), `كلمة ممنوعة «${f}» في فرع ${b.id}`).toBe(false);
    }
  });

  it("إصلاحات التشكيل المؤكدة مطبّقة والصيغ القديمة منعدمة", () => {
    // الإصلاحات الأربعة المؤكدة مقابل المصدر
    expect(src).toContain("«علم بلادي يلفّ كتفيّ مرتديًا الحُلَل»"); // كان: الحُلل
    expect(src).not.toContain("الحُلل»");
    expect(src).toContain("قصيدة «بالعلم نرتقي»"); // كان: بالعِلم
    expect(src).not.toContain("بالعِلم");
    expect(src).toContain("«بدأ الجميع يترقب ما ستقول المعلمة»"); // كان: يترقّب
    expect(src).not.toContain("يترقّب");
    expect(src).toContain("«نال المجد اكتساباً بعد كد طويل»"); // كان: كدّ
    expect(src).not.toContain("بعد كدّ");
    // مطابقة المصدر للاقتباسات
    expect(flat).toContain("الحُلَل");
    expect(flat).toContain("بالعلم نرتقي");
    expect(flat).toContain("بدأ الجميع يترقب ما ستقول المعلمة");
    expect(flat).toContain("نال المجد اكتساباً بعد كد طويل");
  });

  it("عناصر قاعدة البيانات لم تُحذف (8 دروس ونصوصها)", () => {
    const cur = JSON.parse(flat) as { lessons: { slug: string; blocks: unknown[]; vocab: unknown[]; verses: unknown[] }[] };
    expect(cur.lessons.length).toBe(8);
    for (const l of cur.lessons) {
      expect(Object.values(SLUG)).toContain(l.slug);
      expect(l.blocks.length).toBeGreaterThan(0);
      expect(l.vocab.length).toBeGreaterThan(0);
    }
    // القصائد الأربع تحمل أبياتها والنصوص النثرية بلا أبيات (كما في المصدر)
    const withVerses = cur.lessons.filter((l) => l.verses.length > 0).map((l) => l.slug).sort();
    expect(withVerses).toEqual([SLUG.opinion, SLUG.lang, SLUG.ilm, SLUG.sci].sort());
  });
});

/* ------------------------------------------------------------------ */
/* لا تلميحات قبل التسليم — وبقاء البدائل بعد التسليم                  */
/* ------------------------------------------------------------------ */

describe("التلميحات", () => {
  const read = (p: string) => readFileSync(p, "utf8");
  const studentViews = ["src/components/Exam.tsx", "src/components/BranchBody.tsx", "src/components/Start.tsx", "src/components/SubmitReview.tsx"];

  it("لا مكوّن طالب يعرض alt/sec/skill/readingExercises/explanation قبل التسليم", () => {
    for (const p of studentViews) {
      const t = read(p);
      expect(t, p).not.toMatch(/\bb\.alt\b/);
      expect(t, p).not.toMatch(/\bb\.sec\b/);
      expect(t, p).not.toMatch(/\bb\.skill\b/);
      expect(t, p).not.toContain("readingExercises");
      expect(t, p).not.toMatch(/explanation/);
      expect(t, p).not.toContain("تلميح");
    }
  });

  it("شاشة المراجعة قبل التسليم لا تعرض الصحة ولا الإجابة النموذجية", () => {
    const t = read("src/components/SubmitReview.tsx");
    expect(t).not.toMatch(/gradeExam|statusLabel|modelFor|partialNote/);
    expect(t).not.toContain("الإجابة النموذجية");
    expect(t).not.toContain("صحيح");
  });

  it("بعد التسليم تبقى البدائل المقبولة والتوضيحات في مراجعة النتيجة", () => {
    const t = read("src/components/Review.tsx");
    expect(t).toContain("b.alt");
    expect(t).toContain("الإجابة النموذجية");
    const teacher = read("src/components/Teacher.tsx");
    expect(teacher).toContain("b.alt");
    expect(teacher).toContain("b.skill");
  });
});

/* ------------------------------------------------------------------ */
/* عزل التخزين المحلي                                                  */
/* ------------------------------------------------------------------ */

describe("عزل التخزين", () => {
  it("مفاتيح الاختبار كلها محصورة بـ EXAM_ID وبادئة exam:", async () => {
    const store = await import("../src/lib/store");
    const mem = new Map<string, string>();
    const ls = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
      removeItem: (k: string) => void mem.delete(k),
      clear: () => mem.clear(),
      key: (i: number) => [...mem.keys()][i] ?? null,
      get length() {
        return mem.size;
      },
    };
    (globalThis as { localStorage?: unknown }).localStorage = ls;

    // مفتاح اختبار آخر موجود أصلاً — لا يُمسّ
    mem.set("exam:other-exam:vital", "untouched");
    mem.set("pending:other-exam:a1", "untouched");

    const st = store.loadState();
    st.name = "سارة";
    st.phase = "exam";
    store.saveState(st);
    store.setMuted(true);
    const att = store.addAttempt({ name: "سارة", answers: {}, total: 90, percent: 90, counts: { correct: 40, partial: 2, wrong: 2, empty: 1 } });
    expect(att.id).toBe(1);

    expect(mem.get(store.STORAGE_KEYS.state)).toContain("سارة");
    expect(mem.has("exam:other-exam:vital")).toBe(true);
    expect(mem.get("exam:other-exam:vital")).toBe("untouched");
    expect(mem.get("pending:other-exam:a1")).toBe("untouched");
    for (const k of Object.values(store.STORAGE_KEYS)) {
      if (k === store.STORAGE_KEYS.lastStatus) expect(k).toBe(`last-status:${EXAM_ID}`);
      else expect(k.startsWith(`exam:${EXAM_ID}:`)).toBe(true);
    }
    // لا مفتاح واحد من مفاتيح هذا الاختبار يعيد استخدام مفتاح اختبار آخر
    const ours = Object.values(store.STORAGE_KEYS).filter((k) => k.startsWith("exam:"));
    expect(ours.every((k) => k.startsWith(`exam:${EXAM_ID}:`))).toBe(true);

    expect(store.loadState().name).toBe("سارة");
    expect(store.isMuted()).toBe(true);
    expect(store.loadAttempts().length).toBe(1);
  });
});

/* ------------------------------------------------------------------ */
/* عقد Google Sheets                                                   */
/* ------------------------------------------------------------------ */

const START = new Date("2026-12-17T08:00:00.000Z");
const SUBMIT = new Date("2026-12-17T08:12:34.000Z");

function makePayload(attemptId = "att-1"): SubmissionPayload {
  const answers = fullAnswers();
  const reportText = buildReport("سارة", answers, gradeExam(QUESTIONS, answers));
  return buildPayload({
    attemptId,
    studentName: "سارة",
    startAt: START,
    submitAt: SUBMIT,
    answers,
    reportText,
  });
}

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

describe("عقد Google Sheets", () => {
  it("أسماء الحقول وترتيبها مطابقة للمرجع حرفياً", () => {
    const p = makePayload();
    expect(Object.keys(p)).toEqual([
      "token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt",
      "elapsedSec", "summary", "lessons", "details", "reportText",
    ]);
    expect(Object.keys(p.summary)).toEqual([
      "total", "max", "percentage", "gradeLabel", "fullQuestions", "partialQuestions",
      "wrongQuestions", "correctSubparts", "partialSubparts", "wrongSubparts", "unansweredSubparts",
    ]);
    expect(p.token).toBe(SHEETS_TOKEN);
    expect(SHEETS_URL).toBe("https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec");
    expect(p.examId).toBe(EXAM_ID);
    expect(EXAM_ID).toBe("grade-5-arabic-reading-comprehension-all-model-a-fri1812");
    expect(p.examTitle).toBe(EXAM_TITLE);
    expect(p.studentName).toBe("سارة");
    expect(p.startAt).toBe(START.toISOString());
    expect(p.submitAt).toBe(SUBMIT.toISOString());
    expect(p.elapsedSec).toBe(754);
  });

  it("الملخص والدروس والتفاصيل متطابقة مع التصحيح المعروض", () => {
    const p = makePayload();
    const res = gradeExam(QUESTIONS, fullAnswers());
    expect(p.summary.total).toBe(res.total);
    expect(p.summary.max).toBe(TOTAL_MARKS);
    expect(p.summary.percentage).toBe(res.percent);
    expect(p.summary.gradeLabel).toBe("ممتاز");
    expect(p.summary.fullQuestions).toBe(15);
    expect(p.summary.partialQuestions).toBe(0);
    expect(p.summary.wrongQuestions).toBe(0);
    expect(p.summary.correctSubparts).toBe(45);
    expect(p.summary.partialSubparts).toBe(0);
    expect(p.summary.wrongSubparts).toBe(0);
    expect(p.summary.unansweredSubparts).toBe(0);
    expect(p.lessons.length).toBe(8);
    expect(p.lessons.reduce((s, l) => s + l.awarded, 0)).toBe(100);
    expect(p.lessons.reduce((s, l) => s + l.max, 0)).toBe(100);
    expect(p.details.length).toBe(45);
    expect(p.details.every((d) => d.q >= 1 && d.q <= 15)).toBe(true);
    expect(p.details.every((d) => ["أ", "ب", "ج", "د"].includes(d.label))).toBe(true);
    expect(new Set(p.details.map((d) => d.status))).toEqual(new Set(["إجابة صحيحة"]));
    expect(p.reportText).toBe(buildReport("سارة", fullAnswers(), res));
    expect(p.reportText).toContain("سارة");
    expect(p.reportText).toContain("من 100");
  });

  it("إعادة الإرسال تستخدم نفس attemptId ونفس الحمولة", () => {
    const a = makePayload("att-42");
    const b = makePayload("att-42");
    expect(a).toEqual(b);
    expect(newAttemptId()).not.toBe(newAttemptId());
  });

  it("الترويسة text/plain;charset=utf-8 والمهلة 30s و3 محاولات بفاصل 2s/5s", () => {
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(pendingKey("a1")).toBe(`pending:${EXAM_ID}:a1`);

    const headersSeen: Record<string, string>[] = [];
    let calls = 0;
    const fetchImpl: FetchLike = (_url, init) => {
      calls++;
      headersSeen.push(init.headers as Record<string, string>);
      return Promise.resolve({ text: () => Promise.resolve('{"ok":true}') });
    };
    return sendWithRetry(makePayload(), { fetchImpl, storage: new MemStorage(), sleep: async () => {} }).then((ok) => {
      expect(ok).toBe(true);
      expect(calls).toBe(1);
      expect(headersSeen[0]["Content-Type"]).toBe("text/plain;charset=utf-8");
    });
  });

  it("يفشل بعد 3 محاولات وينجح ردّ ok أو duplicate فقط", async () => {
    let calls = 0;
    const failing: FetchLike = () => {
      calls++;
      return Promise.resolve({ text: () => Promise.resolve('{"ok":false}') });
    };
    const storage = new MemStorage();
    const okFail = await sendWithRetry(makePayload("att-f"), { fetchImpl: failing, storage, sleep: async () => {} });
    expect(okFail).toBe(false);
    expect(calls).toBe(3);
    // الحُفظت في pending بالمفتاح الصحيح
    expect(storage.getItem(pendingKey("att-f"))).toBeTruthy();
    expect(JSON.parse(storage.getItem(pendingKey("att-f"))!).examId).toBe(EXAM_ID);

    const dup: FetchLike = () => Promise.resolve({ text: () => Promise.resolve('{"duplicate":true}') });
    expect(await sendWithRetry(makePayload("att-d"), { fetchImpl: dup, storage: new MemStorage(), sleep: async () => {} })).toBe(true);

    const bad: FetchLike = () => Promise.resolve({ text: () => Promise.resolve("<html>CORS</html>") });
    expect(await sendWithRetry(makePayload("att-x"), { fetchImpl: bad, storage: new MemStorage(), sleep: async () => {} })).toBe(false);
  });

  it("النجاح يحذف pending والفشل يبقيه — وretryPending يرسل ملك هذا الاختبار فقط", async () => {
    const storage = new MemStorage();
    // حمولة معلّقة لنا + حمولة اختبار آخر + مفتاح شاذ
    storage.setItem(pendingKey("mine"), JSON.stringify({ ...makePayload("mine"), token: "قديم" }));
    storage.setItem("pending:other-exam:o1", JSON.stringify({ ...makePayload("o1"), examId: "other-exam" }));
    storage.setItem("junk-key", "لا شيء");

    const sent: SubmissionPayload[] = [];
    const fetchImpl: FetchLike = (_url, init) => {
      sent.push(JSON.parse(init.body as string));
      return Promise.resolve({ text: () => Promise.resolve('{"ok":true}') });
    };
    const n = await retryPending({ fetchImpl, storage, sleep: async () => {} });
    expect(n).toBe(1);
    expect(sent.length).toBe(1);
    expect(sent[0].examId).toBe(EXAM_ID);
    expect(sent[0].attemptId).toBe("mine");
    expect(sent[0].token).toBe(SHEETS_TOKEN); // الرمز محدَّث من الإعدادات الحالية
    expect(storage.getItem(pendingKey("mine"))).toBeNull();
    expect(storage.getItem("pending:other-exam:o1")).toBeTruthy(); // لم يُمسّ
    expect(storage.getItem("junk-key")).toBe("لا شيء");

    // إرسال ناجح يحذف pending مباشرة
    const okStorage = new MemStorage();
    await sendWithRetry(makePayload("ok1"), { fetchImpl, storage: okStorage, sleep: async () => {} });
    expect(okStorage.getItem(pendingKey("ok1"))).toBeNull();
  });

  it("لا يُعاد الإرسال من نافذتين: retryPending يعيد الجولة نفسها", async () => {
    const storage = new MemStorage();
    storage.setItem(pendingKey("p1"), JSON.stringify(makePayload("p1")));
    let calls = 0;
    const slow: FetchLike = () => {
      calls++;
      return new Promise((resolve) => setTimeout(() => resolve({ text: () => Promise.resolve('{"ok":true}') }), 20));
    };
    const [a, b] = await Promise.all([
      retryPending({ fetchImpl: slow, storage, sleep: async () => {} }),
      retryPending({ fetchImpl: slow, storage, sleep: async () => {} }),
    ]);
    expect(a).toBe(1);
    expect(b).toBe(1);
    expect(calls).toBe(1);
  });

  it("الإرسال لا ينتظره أي كشف استثناء: الردّ غير JSON = فشل بلا رمي", async () => {
    const weird: FetchLike = () => Promise.reject(new Error("network down"));
    await expect(sendWithRetry(makePayload("w1"), { fetchImpl: weird, storage: new MemStorage(), sleep: async () => {} })).resolves.toBe(false);
    const noStorage = await sendWithRetry(makePayload("w2"), { fetchImpl: weird, storage: null, sleep: async () => {} });
    expect(noStorage).toBe(false);
  });
});

/* ------------------------------------------------------------------ */
/* مساعدة لفحص الأبيات                                                 */
/* ------------------------------------------------------------------ */

function segs(s: Seg[], b: Branch): string {
  return s.map((x) => (typeof x === "string" ? x : b.blanks[x.b].answers[0])).join("");
}
function lineText(l: Line, b: Branch): string {
  return l.t === "p" ? segs(l.segs, b) : `${segs(l.h[0], b)} ${segs(l.h[1], b)}`;
}

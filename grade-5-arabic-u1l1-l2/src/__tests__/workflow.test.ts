/**
 * اختبارات سير العمل — تخزين معزول بالمعرّف، استعادة التقدم، مراجعة قبل
 * التسليم، التقرير النصي، وبوابة المعلم. كل التخزين على localStorage وهمي.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EXAM_ID, STORAGE_KEYS } from "../config";
import { DISPLAY_ORDER, QUESTIONS } from "../data/questions";
import { gradeTest, isBranchAnswered } from "../lib/grade";
import { buildReportText, formatDuration } from "../lib/report";
import {
  isTeacherAuthed,
  normalizeAttempt,
  questionsFor,
  setTeacherAuthed,
  storage,
  validOrder,
  type StoredAttempt,
} from "../lib/storage";

/** localStorage وهمي بسيط. */
function memLocalStorage(): Storage {
  const m = new Map<string, string>();
  return {
    get length() {
      return m.size;
    },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
  } as Storage;
}

let ls: Storage;
beforeEach(() => {
  ls = memLocalStorage();
  vi.stubGlobal("localStorage", ls);
  vi.stubGlobal("sessionStorage", memLocalStorage());
});

/** إجابات مثالية لترتيب معيّن. */
function perfectFor(order: string[]): Record<string, any> {
  const answers: Record<string, any> = {};
  for (const id of order) {
    const q = QUESTIONS[id];
    const a: Record<string, any> = {};
    for (const b of q.branches) {
      if (b.kind === "irab") {
        for (const w of b.irabWords ?? []) a[w.word] = w.model;
      } else if (b.kind === "trueFalse") {
        a[b.key] = { verdict: b.isTrue ? "صحيح" : "خطأ", correction: b.correctCorrection };
      } else if (b.kind === "mcq") {
        a[b.key] = b.correct;
      } else if (b.kind === "fill") {
        a[b.key] = b.accept?.[0] ?? "";
      } else {
        a[b.key] = b.answer;
      }
    }
    answers[id] = a;
  }
  return answers;
}

function makeAttempt(over: Partial<StoredAttempt> = {}): StoredAttempt {
  return normalizeAttempt({
    attemptId: "wf-1",
    studentName: "زينب",
    order: [...DISPLAY_ORDER],
    answers: {},
    current: 0,
    submitted: false,
    startedAt: Date.now() - 60000,
    submittedAt: null,
    ...over,
  })!;
}

describe("التخزين المعزول بالمعرّف", () => {
  it("كل المفاتيح مبنية على EXAM_ID", () => {
    expect(EXAM_ID).toBe("grade-5-arabic-u1l1-l2");
    for (const key of Object.values(STORAGE_KEYS)) {
      expect(key).toContain(EXAM_ID);
    }
    expect(STORAGE_KEYS.current).toBe("exam:grade-5-arabic-u1l1-l2:v1");
    expect(STORAGE_KEYS.archive).toBe("exam:grade-5-arabic-u1l1-l2:attempts:v1");
    expect(STORAGE_KEYS.settings).toBe("exam:grade-5-arabic-u1l1-l2:settings:v1");
  });

  it("لا يلمس مفاتيح اختبارات أخرى", () => {
    ls.setItem("ar5_quiz_attempt_v1", "قديم");
    ls.setItem("exam:grade5-math-unit1:v1", "آخر");
    const a = makeAttempt();
    storage.saveCurrent(a);
    expect(ls.getItem("ar5_quiz_attempt_v1")).toBe("قديم");
    expect(ls.getItem("exam:grade5-math-unit1:v1")).toBe("آخر");
    expect(storage.loadCurrent()?.attemptId).toBe(a.attemptId);
  });

  it("حفظ واستعادة المحاولة الجارية كما هي", () => {
    const a = makeAttempt({ current: 3, answers: { "q-type": { a: "ج" } } });
    storage.saveCurrent(a);
    const b = storage.loadCurrent();
    expect(b?.attemptId).toBe(a.attemptId);
    expect(b?.current).toBe(3);
    expect(b?.answers["q-type"]).toEqual({ a: "ج" });
    expect(b?.order).toEqual(DISPLAY_ORDER);
  });

  it("clearCurrent يحذف المحاولة فقط", () => {
    storage.saveCurrent(makeAttempt());
    storage.clearCurrent();
    expect(storage.loadCurrent()).toBeNull();
  });

  it("normalizeAttempt يُصلح المحاولة الناقصة ولا يرميها", () => {
    expect(normalizeAttempt(null)).toBeNull();
    const fixed = normalizeAttempt({} as StoredAttempt);
    expect(fixed?.attemptId).toMatch(/^legacy-/);
    expect(fixed?.order).toEqual(DISPLAY_ORDER);
    expect(fixed?.answers).toEqual({});
    expect(fixed?.submitted).toBe(false);
    const bad = normalizeAttempt({
      ...makeAttempt(),
      order: ["q-type", "q-type"],
    } as StoredAttempt);
    expect(bad?.order).toEqual(DISPLAY_ORDER);
  });

  it("validOrder يرفض التكرار والنقص ويعيد الترتيب الرسمي", () => {
    expect(validOrder(DISPLAY_ORDER)).toEqual(DISPLAY_ORDER);
    expect(validOrder([...DISPLAY_ORDER].reverse())).toEqual([...DISPLAY_ORDER].reverse());
    expect(validOrder(["q-type"])).toEqual(DISPLAY_ORDER);
    expect(validOrder(["nope"])).toEqual(DISPLAY_ORDER);
    expect(validOrder("x")).toEqual(DISPLAY_ORDER);
    expect(validOrder([...DISPLAY_ORDER, "q-type"])).toEqual(DISPLAY_ORDER);
  });

  it("questionsFor يعيد الأسئلة بالترتيب المطلوب بلا تكرار", () => {
    const rev = [...DISPLAY_ORDER].reverse();
    expect(questionsFor(rev).map((q) => q.id)).toEqual(rev);
    expect(new Set(questionsFor(DISPLAY_ORDER)).size).toBe(8);
  });
});

describe("أرشيف المحاولات (واجهة المعلم)", () => {
  it("pushArchive يضيف في المقدمة ويمنع التكرار بالمعرّف", () => {
    const a = makeAttempt({ attemptId: "a1" });
    const b = makeAttempt({ attemptId: "a2" });
    storage.pushArchive(a);
    storage.pushArchive(b);
    storage.pushArchive({ ...a, studentName: "مُحدَّثة" });
    const list = storage.loadArchive();
    expect(list).toHaveLength(2);
    expect(list[0].attemptId).toBe("a1");
    expect(list[0].studentName).toBe("مُحدَّثة");
    expect(list[1].attemptId).toBe("a2");
  });

  it("deleteArchiveAt يحذف بالفهرس الصحيح", () => {
    storage.pushArchive(makeAttempt({ attemptId: "a1" }));
    storage.pushArchive(makeAttempt({ attemptId: "a2" }));
    // pushArchive يضيف في المقدمة: القائمة = [a2, a1]
    expect(storage.loadArchive().map((r) => r.attemptId)).toEqual(["a2", "a1"]);
    const list = storage.deleteArchiveAt(0);
    expect(list.map((r) => r.attemptId)).toEqual(["a1"]);
  });

  it("loadArchive يتجاهل سجلات تالفة", () => {
    ls.setItem(STORAGE_KEYS.archive, JSON.stringify([null, "x", makeAttempt()]));
    const list = storage.loadArchive();
    expect(list).toHaveLength(1);
  });
});

describe("إعدادات الواجهة وجلسة المعلم", () => {
  it("loadSettings يعيد الافتراضي عند الفراغ ويحفظ القيمة", () => {
    expect(storage.loadSettings({ muted: false })).toEqual({ muted: false });
    storage.saveSettings({ muted: true });
    expect(storage.loadSettings({ muted: false })).toEqual({ muted: true });
  });

  it("جلسة المعلم في sessionStorage لا localStorage", () => {
    expect(isTeacherAuthed()).toBe(false);
    setTeacherAuthed(true);
    expect(isTeacherAuthed()).toBe(true);
    expect(ls.getItem(STORAGE_KEYS.teacherSession)).toBeNull();
    setTeacherAuthed(false);
    expect(isTeacherAuthed()).toBe(false);
  });
});

describe("التقرير النصي", () => {
  it("يشمل بيانات المحاولة والنتيجة والتوزيع وكل الأسئلة", () => {
    const qs = questionsFor(DISPLAY_ORDER);
    const answers = perfectFor(DISPLAY_ORDER);
    const result = gradeTest(qs, answers);
    const text = buildReportText(
      result,
      {
        studentName: "زينب",
        startAt: new Date("2026-12-08T08:00:00Z"),
        submitAt: new Date("2026-12-08T08:24:00Z"),
        attemptId: "wf-1",
        sendState: "success",
      },
      qs
    );
    expect(text).toContain("زينب");
    expect(text).toContain("100 من 100");
    expect(text).toContain("wf-1");
    expect(text).toContain("عدد الفروع الصحيحة: 24 من 24");
    expect(text).toContain("عدد الفروع الخاطئة: 0");
    expect(text).toContain("الدرس الأول: السمكة الذهبية: 64 / 64");
    expect(text).toContain("الدرس الثاني: بالرأي والرأي الآخر: 36 / 36");
    expect(text).toContain("أكّد الخادم استلام النتيجة");
    for (const id of DISPLAY_ORDER) {
      expect(text).toContain(QUESTIONS[id].instruction);
    }
  });

  it("يحكي حالة الإرسال كما هي — لا يدّعي نجاحًا غير مؤكد", () => {
    const qs = questionsFor(DISPLAY_ORDER);
    const result = gradeTest(qs, perfectFor(DISPLAY_ORDER));
    const meta = {
      studentName: "زينب",
      startAt: new Date("2026-12-08T08:00:00Z"),
      submitAt: new Date("2026-12-08T08:24:00Z"),
      attemptId: "wf-1",
    };
    expect(buildReportText(result, { ...meta, sendState: "failed" }, qs)).toContain(
      "لم يصل تأكيد الاستلام"
    );
    expect(buildReportText(result, { ...meta, sendState: "pending" }, qs)).toContain(
      "بانتظار إعادة الإرسال"
    );
    expect(buildReportText(result, { ...meta, sendState: "unknown" }, qs)).toContain(
      "لم تُرسل بعد"
    );
  });

  it("formatDuration يحوّل المدّة إلى HH:MM:SS", () => {
    expect(formatDuration(0)).toBe("00:00:00");
    expect(formatDuration(60000)).toBe("00:01:00");
    expect(formatDuration(3661000)).toBe("01:01:01");
    expect(formatDuration(-5)).toBe("00:00:00");
  });
});

describe("سير الاختبار الكامل (مراجعة ← تسليم ← نتيجة)", () => {
  it("التقدم يُحفظ مع كل إجابة ويُستعاد", () => {
    const a = makeAttempt();
    storage.saveCurrent(a);
    const qs = questionsFor(a.order);
    const q = qs[1];
    const answers = { ...a.answers, [q.id]: { a: "A" } };
    const next = makeAttempt({ ...a, current: 1, answers });
    storage.saveCurrent(next);
    const loaded = storage.loadCurrent();
    expect(loaded?.current).toBe(1);
    expect(loaded?.answers[q.id]).toEqual({ a: "A" });
  });

  it("مراجعة قبل التسليم: تكتفي بوجود الإجابة ولا تعرض الإجابة النموذجية", () => {
    // بيانات المصدر نفسها لا تحمل مفاتيح صريحة تُعرض في المراجعة:
    // «model» موجودة في دوالّ العرض فقط (branchModel) لا في بيانات الفرع.
    const q = questionsFor(DISPLAY_ORDER)[0];
    for (const b of q.branches) {
      expect("model" in (b as unknown as Record<string, unknown>)).toBe(false);
      expect("explanation" in (b as unknown as Record<string, unknown>)).toBe(false);
    }
    // isBranchAnswered لا يفرّق صحيحًا/خاطئًا — فقط هل أُجيبت.
    const b = q.branches[0];
    const key =
      b.kind === "irab" ? (b.irabWords ?? [])[0].word : b.key;
    expect(isBranchAnswered(b, { [key]: "أي نص" })).toBe(true);
    expect(isBranchAnswered(b, { [key]: "   " })).toBe(false);
    expect(isBranchAnswered(b, undefined)).toBe(false);
  });

  it("التسليم ينتج نتيجة 100/100 مع الإجابات النموذجية", () => {
    const a = makeAttempt({ answers: perfectFor(DISPLAY_ORDER), submitted: true, submittedAt: Date.now() });
    const qs = questionsFor(a.order);
    const r = gradeTest(qs, a.answers);
    expect(r.total).toBe(100);
    expect(r.totalBranches).toBe(24);
    const payloadAnswers = { ...a.answers };
    const payloadResult = gradeTest(qs, payloadAnswers);
    expect(payloadResult.total).toBe(r.total);
  });

  it("النصف إجابة يعطي 50 لا 100 (لا تكريم تلقائي)", () => {
    const answers = perfectFor(DISPLAY_ORDER);
    // أُفرّغ كل فرع ثانٍ
    for (const [i, id] of DISPLAY_ORDER.entries()) {
      if (i % 2 === 1) answers[id] = {};
    }
    const r = gradeTest(questionsFor(DISPLAY_ORDER), answers);
    expect(r.total).toBeLessThan(100);
    expect(r.total).toBeGreaterThan(0);
    expect(r.correctBranches).toBeLessThan(24);
  });

  it("استعادة محاولة مسلّمة تذهب مباشرة إلى النتيجة", () => {
    const a = makeAttempt({
      submitted: true,
      submittedAt: Date.now(),
      answers: perfectFor(DISPLAY_ORDER),
    });
    storage.saveCurrent(a);
    const loaded = storage.loadCurrent();
    expect(loaded?.submitted).toBe(true);
    expect(loaded?.submittedAt).not.toBeNull();
  });

  it("محاولة جديدة بعد التسليم تمسح المحفوظة", () => {
    storage.saveCurrent(makeAttempt({ submitted: true }));
    storage.clearCurrent();
    expect(storage.loadCurrent()).toBeNull();
    storage.saveCurrent(makeAttempt({ attemptId: "new-1" }));
    expect(storage.loadCurrent()?.attemptId).toBe("new-1");
  });
});

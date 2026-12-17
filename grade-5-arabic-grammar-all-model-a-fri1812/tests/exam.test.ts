import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
import { ALL_BRANCHES, BRANCH_LETTERS, QUESTIONS, TOTAL_BRANCHES, TOTAL_MARKS } from "../src/data";
import type { Answers, Branch } from "../src/data/types";
import {
  countAnswered,
  describeStudentAnswer,
  fillState,
  gradeAll,
  gradeBranch,
  gradeLabel,
  normArabic,
  pickAnswerIndexes,
} from "../src/lib/grade";
import { buildReport, reportFileName } from "../src/lib/report";
import {
  STORAGE_KEYS,
  addAttempt,
  clearLastSendStatus,
  clearState,
  deleteAttempt,
  isMuted,
  isTeacherSession,
  loadAttempts,
  loadLastSendStatus,
  loadState,
  saveLastSendStatus,
  saveState,
  setMuted,
  setTeacherSession,
} from "../src/lib/store";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  newAttemptId,
  pendingKey,
  retryPending,
  sendWithRetry,
  type StorageLike,
} from "../src/lib/submit";

function perfectAnswerOf(b: Branch) {
  switch (b.type) {
    case "mcq":
    case "select":
      return b.answer;
    case "fields":
      return b.fields.map((f) => f.answer);
    case "pick":
      return pickAnswerIndexes(b);
    case "order":
      return [...b.answer];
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
  it("يضم 15 سؤالاً و45 فرعاً ومجموع العلامات الفعلي 45", () => {
    expect(QUESTIONS).toHaveLength(15);
    expect(ALL_BRANCHES).toHaveLength(45);
    expect(TOTAL_BRANCHES).toBe(45);
    expect(TOTAL_MARKS).toBe(45);
    QUESTIONS.forEach((q, qi) => {
      expect(q.id).toBe(qi + 1);
      expect(q.branches).toHaveLength(3);
      expect(q.sources.length).toBeGreaterThan(0);
      expect(q.ruleTitle.trim().length).toBeGreaterThan(0);
      expect(q.ruleExplain.trim().length).toBeGreaterThan(0);
    });
  });

  it("كل فرع سليم البنية وخياراته فريدة وإجابته النموذجية موجودة وله شرح", () => {
    const ids = new Set<string>();
    for (const { b } of ALL_BRANCHES) {
      expect(ids.has(b.id)).toBe(false);
      ids.add(b.id);
      expect(b.prompt.trim().length).toBeGreaterThan(0);
      expect(b.explain.trim().length).toBeGreaterThan(0);

      if (b.type === "mcq" || b.type === "select") {
        expect(b.options).toContain(b.answer);
        expect(new Set(b.options).size).toBe(b.options.length);
      } else if (b.type === "fields") {
        expect(b.fields.length).toBeGreaterThan(0);
        for (const f of b.fields) {
          expect(f.options).toContain(f.answer);
          expect(new Set(f.options).size).toBe(f.options.length);
        }
      } else if (b.type === "pick") {
        const idx = pickAnswerIndexes(b);
        expect(idx.length).toBe(b.answers.length);
        expect(idx.every((i) => i >= 0)).toBe(true);
        expect(new Set(idx).size).toBe(idx.length);
      } else if (b.type === "order") {
        expect([...b.pieces].sort()).toEqual([...b.answer].sort());
        expect(b.pieces).not.toEqual(b.answer);
      }
    }
  });

  it("الإجابات النموذجية تعطي 45/45 (100%) والاختبار الفارغ يعطي 0/45", () => {
    const full = gradeAll(allPerfect());
    expect(full.total).toBe(45);
    expect(full.max).toBe(45);
    expect(full.percent).toBe(100);
    expect(full.counts).toEqual({ full: 45, partial: 0, wrong: 0, blank: 0 });
    expect(countAnswered(allPerfect())).toBe(45);

    const empty = gradeAll({});
    expect(empty.total).toBe(0);
    expect(empty.max).toBe(45);
    expect(empty.percent).toBe(0);
    expect(empty.counts).toEqual({ full: 0, partial: 0, wrong: 0, blank: 45 });
    expect(countAnswered({})).toBe(0);
  });

  it("التصحيح الجزئي يعمل بدقة على فروع الحقول والتحديد المتعدد والترتيب", () => {
    // 1-2: 4 حقول (ربع علامة لكل حقل)
    const b12 = QUESTIONS[0].branches[1];
    expect(b12.type).toBe("fields");
    const r12 = gradeBranch(b12, ["جملة اسمية", "جملة فعلية", "جملة فعلية", null]);
    expect(r12.score).toBeCloseTo(0.5);
    expect(r12.status).toBe("partial");
    expect(fillState(b12, ["جملة اسمية", null, null, null])).toBe("partial");

    // 3-1: تحديد 4 أفعال ماضية (خصم عن الخطأ بحد أدنى 0)
    const b31 = QUESTIONS[2].branches[0];
    expect(b31.type).toBe("pick");
    const right31 = pickAnswerIndexes(b31 as Extract<Branch, { type: "pick" }>);
    expect(right31).toHaveLength(4);
    expect(gradeBranch(b31, right31.slice(0, 2)).score).toBeCloseTo(0.5);
    expect(gradeBranch(b31, [...right31.slice(0, 2), 1]).score).toBeCloseTo(0.25);
    expect(gradeBranch(b31, [1, 2, 3]).score).toBe(0);

    // 13-3: ترتيب 4 قطع (ربع علامة لكل موضع)
    const b133 = QUESTIONS[12].branches[2];
    expect(b133.type).toBe("order");
    const ans133 = (b133 as Extract<Branch, { type: "order" }>).answer;
    expect(gradeBranch(b133, [ans133[0], ans133[2], ans133[1], ans133[3]]).score).toBeCloseTo(0.5);
    expect(gradeBranch(b133, [ans133[0]]).score).toBeCloseTo(0.25);
    expect(fillState(b133, [ans133[0]])).toBe("partial");
  });

  it("التشكيل يميّز بين الخيارات النحوية المضبوطة (6-2 و8-2 و9-3)", () => {
    const b82 = QUESTIONS[7].branches[1];
    expect(gradeBranch(b82, "لم يتأخرْ المجتهدُ عن الدرسِ.").status).toBe("full");
    expect(gradeBranch(b82, "لم يتأخرَ المجتهدُ عن الدرسِ.").status).toBe("wrong");
    expect(gradeBranch(b82, "لم يتأخرُ المجتهدُ عن الدرسِ.").status).toBe("wrong");

    const b93 = QUESTIONS[8].branches[2];
    expect(gradeBranch(b93, "أقولَ").status).toBe("full");
    expect(gradeBranch(b93, "أقولُ").status).toBe("wrong");
    expect(gradeBranch(b93, "أقولْ").status).toBe("wrong");

    const b62 = QUESTIONS[5].branches[1];
    expect(gradeBranch(b62, ["ناشرٌ", "مجهولٌ", "مُستعمِلٌ", "مُكرَمٌ"]).score).toBe(1);
    expect(gradeBranch(b62, ["ناشرٌ", "مجهولٌ", "مُستعمَلٌ", "مُكرِمٌ"]).score).toBeCloseTo(0.5);
  });

  it("دالة normArabic تطبّع التشكيل والهمزات والتاء المربوطة والألف المقصورة", () => {
    expect(normArabic("إِقَامَةٌ")).toBe("اقامه");
    expect(normArabic("أَعْجَبَنِي")).toBe("اعجبني");
    expect(normArabic("على")).toBe("علي");
    expect(normArabic("الـمـصـدرُ")).toBe("المصدر");
  });

  it("سلم التقديرات مطابق لمرجع grade5-math-unit1", () => {
    expect(gradeLabel(95)).toBe("ممتاز");
    expect(gradeLabel(85)).toBe("جيد جداً");
    expect(gradeLabel(75)).toBe("جيد");
    expect(gradeLabel(65)).toBe("مقبول");
    expect(gradeLabel(50)).toBe("ضعيف");
    expect(gradeLabel(49.9)).toBe("يحتاج إلى دعم");
  });
});

describe("التصحيحات اللغوية والنحوية والصرفية", () => {
  it("التصحيحات المؤكدة حاضرة والصيغ الخاطئة القديمة غائبة", () => {
    expect(QUESTIONS[0].branches[0].explain).toContain("يحتاجان إلى ما يُتمّ معناهما");
    expect(QUESTIONS[0].branches[0].explain).not.toContain("تحتاجان");

    expect(QUESTIONS[1].branches[2].explain).toContain("أمّا «أعجبني» ففعل ماضٍ");
    expect(QUESTIONS[7].branches[2].prompt).not.toContain("الملوّنة");
    expect(QUESTIONS[7].branches[2].prompt).toContain("بين قوسين");
    expect(QUESTIONS[7].branches[1].explain).toContain("لالتقاء الساكنين");

    expect(QUESTIONS[8].ruleExplain).toContain("يُنصب الفعل المضارع");
    expect(QUESTIONS[9].branches[1].explain).toContain("يُنصب بالكسرة جمعُ المؤنث السالم");
    expect(QUESTIONS[9].branches[1].explain).not.toContain("تُنصب بالكسرة");

    const b112 = QUESTIONS[10].branches[1] as Extract<Branch, { type: "fields" }>;
    expect(b112.fields[1].label).toBe("فعلها الماضي");
    expect(QUESTIONS[11].branches[2].prompt).not.toContain("اشتُقّ منه المصدر");

    expect(QUESTIONS[12].branches[0].explain).toContain("أمّا «واظبَ» ففعل ماضٍ");
    expect(QUESTIONS[14].branches[2].explain).toContain("إفالة");
    expect(QUESTIONS[14].branches[2].explain).not.toContain("مصدر الفعل «أقامَ» على وزن إفعال،");
    expect(QUESTIONS[14].ruleExplain).toContain("ويُنصب بالفتحة");
  });
});

describe("غياب التلميحات قبل التسليم وبقاء الشرح بعده", () => {
  const root = path.resolve(__dirname, "..");

  it("مكوّنات ما قبل التسليم لا تعرض الشرح أو القاعدة أو الملاحظات أو الإجابة النموذجية", () => {
    const preSubmitFiles = [
      "src/components/Welcome.tsx",
      "src/components/Quiz.tsx",
      "src/components/Passage.tsx",
      "src/components/SubmitReview.tsx",
    ];
    const forbidden = /\.(explain|ruleTitle|ruleExplain|rubricNote|sources|level|answer|answers)\b|\bhint\b|تلميح|gradeBranch|gradeAll|correctText/;
    for (const rel of preSubmitFiles) {
      const raw = fs.readFileSync(path.join(root, rel), "utf8");
      const code = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
      expect(code, `تم العثور على تسريب محتمل في ${rel}`).not.toMatch(forbidden);
    }
    const branchInput = fs.readFileSync(path.join(root, "src/components/BranchInput.tsx"), "utf8");
    expect(branchInput).not.toMatch(/\.(explain|ruleTitle|ruleExplain|rubricNote|sources|level)\b|\bhint\b|تلميح/);
  });

  it("بوابة المعلم تحتوي كلمة المرور somer173 دون عرضها في الواجهة", () => {
    const teacher = fs.readFileSync(path.join(root, "src/components/Teacher.tsx"), "utf8");
    expect(teacher).toContain('const PASSWORD = "somer173"');
    const occurrences = teacher.match(/somer173/g) ?? [];
    expect(occurrences).toHaveLength(1);
  });

  it("Results تعرض الشرح وشرح القاعدة بعد التسليم وdescribeStudentAnswer لا تكشف الحل", () => {
    const results = fs.readFileSync(path.join(root, "src/components/Results.tsx"), "utf8");
    expect(results).toContain("b.explain");
    expect(results).toContain("q.ruleExplain");

    const b11 = QUESTIONS[0].branches[0];
    expect(describeStudentAnswer(b11, undefined)).toBe("لم تُجب بعد");
    expect(describeStudentAnswer(b11, "على الشاطئِ")).toBe("على الشاطئِ");
    expect(describeStudentAnswer(b11, "على الشاطئِ")).not.toContain("الشاطئُ ساحرٌ");
  });
});

describe("عزل التخزين المحلي والتقرير النصي", () => {
  it("جميع مفاتيح التخزين تحتوي EXAM_ID ولا تمسّ اختبارات أخرى", () => {
    for (const key of Object.values(STORAGE_KEYS)) {
      expect(key).toContain(EXAM_ID);
    }
    const local = makeMemoryStorage();
    const session = makeMemoryStorage();
    local.setItem("exam:other-exam:state", '{"name":"سارة"}');
    local.setItem("ar5g_state_v1", '{"name":"قديم"}');

    saveState({ name: "ليان", answers: { "1-1": "الشاطئُ ساحرٌ" }, qi: 2, submitted: false }, local);
    expect(loadState(local)?.name).toBe("ليان");
    expect(loadState(local)?.qi).toBe(2);

    const att = addAttempt("ليان", { "1-1": "الشاطئُ ساحرٌ" }, local);
    expect(loadAttempts(local)).toHaveLength(1);
    deleteAttempt(att.id, local);
    expect(loadAttempts(local)).toHaveLength(0);

    setMuted(true, local);
    expect(isMuted(local)).toBe(true);
    setTeacherSession(true, session);
    expect(isTeacherSession(session)).toBe(true);

    saveLastSendStatus("failed", local);
    expect(loadLastSendStatus(local)).toBe("failed");
    clearLastSendStatus(local);
    expect(loadLastSendStatus(local)).toBeNull();

    clearState(local);
    expect(loadState(local)).toBeNull();
    expect(local.getItem("exam:other-exam:state")).toBe('{"name":"سارة"}');
    expect(local.getItem("ar5g_state_v1")).toBe('{"name":"قديم"}');
  });

  it("التقرير النصي يطابق نتائج التصحيح ويحتوي جميع الأسئلة والشروح", () => {
    const answers = allPerfect();
    const txt = buildReport("سلمى", answers);
    expect(txt).toContain("سلمى");
    expect(txt).toContain("45 من 45");
    expect(txt).toContain("100%");
    expect(txt).toContain(QUESTIONS[0].ruleExplain);
    expect(txt).toContain(QUESTIONS[14].branches[2].explain);
    expect(reportFileName("سلمى أحمد")).toBe("تقرير-قواعد-الصف-الخامس-سلمى-أحمد.txt");
  });
});

describe("عقد Google Sheets (Mock Fetch فقط)", () => {
  it("الإعدادات والثوابت تطابق مرجع grade5-math-unit1", () => {
    expect(EXAM_ID).toBe("grade-5-arabic-grammar-all-model-a-fri1812");
    expect(EXAM_TITLE).toBe("Grade 5 Arabic-grammar-All-Model-A-FRI1812");
    expect(SHEETS_URL).toContain("https://script.google.com/macros/s/");
    expect(SHEETS_TOKEN).toBeTruthy();
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
  });

  it("بنود الحمولة وترتيبها تطابق العقد تماماً", () => {
    const answers: Answers = {
      "1-1": "الشاطئُ ساحرٌ",
      "1-2": ["جملة اسمية", "جملة فعلية", "جملة فعلية", "جملة فعلية"], // 0.75
      "1-3": "جملة اسمية؛ لأنها بدأت باسم",
    };
    const reportText = buildReport("نور", answers);
    const attemptId = newAttemptId();
    const startAt = new Date("2026-12-17T10:00:00.000Z");
    const submitAt = new Date("2026-12-17T10:12:34.900Z");
    const payload = buildPayload({ attemptId, studentName: "نور", startAt, submitAt, answers, reportText });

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
    expect(payload.token).toBe(SHEETS_TOKEN);
    expect(payload.attemptId).toBe(attemptId);
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examTitle).toBe(EXAM_TITLE);
    expect(payload.elapsedSec).toBe(754);
    expect(payload.summary.total).toBe(2.75);
    expect(payload.summary.max).toBe(45);
    expect(payload.summary.partialQuestions).toBe(1);
    expect(payload.summary.wrongQuestions).toBe(14);
    expect(payload.summary.correctSubparts).toBe(2);
    expect(payload.summary.partialSubparts).toBe(1);
    expect(payload.summary.unansweredSubparts).toBe(42);
    expect(payload.details).toHaveLength(45);
    expect(Object.keys(payload.details[0])).toEqual([
      "q",
      "qTitle",
      "lessons",
      "label",
      "status",
      "awarded",
      "marks",
      "studentAnswer",
      "correctAnswer",
    ]);
    expect(payload.details[0].label).toBe(BRANCH_LETTERS[0]);
    expect(payload.details[0].status).toBe("إجابة صحيحة");
    expect(payload.details[1].status).toBe("إجابة صحيحة جزئياً");
    expect(payload.details[3].studentAnswer).toBe("—");
    expect(payload.details[3].status).toBe("لم يُجب");
    expect(payload.lessons.length).toBeGreaterThan(0);
    expect(payload.reportText).toBe(reportText);
  });

  it("يرسل بـ text/plain;charset=utf-8 ويعيد المحاولة مرتين بفاصل 2s ثم 5s ويحفظ المعلّق عند الفشل", async () => {
    const storage = makeMemoryStorage();
    const delays: number[] = [];
    const calls: { url: string; init: RequestInit }[] = [];
    const payload = buildPayload({
      attemptId: "att-fail-1",
      studentName: "مريم",
      startAt: new Date("2026-12-17T08:00:00Z"),
      submitAt: new Date("2026-12-17T08:05:00Z"),
      answers: {},
      reportText: buildReport("مريم", {}),
    });

    const ok = await sendWithRetry(payload, {
      storage,
      sleep: async (ms) => {
        delays.push(ms);
      },
      fetchImpl: async (url, init) => {
        calls.push({ url, init });
        return { text: async () => JSON.stringify({ ok: false }) };
      },
    });

    expect(ok).toBe(false);
    expect(calls).toHaveLength(3);
    expect(delays).toEqual([2000, 5000]);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect(calls[0].init.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(storage.getItem(pendingKey("att-fail-1"))).not.toBeNull();
  });

  it("يقبل ok:true وduplicate:true فقط ويرفض غير JSON والمهلة المنتهية", async () => {
    const storage = makeMemoryStorage();
    const payload = buildPayload({
      attemptId: "att-dup-1",
      studentName: "هند",
      startAt: new Date("2026-12-17T08:00:00Z"),
      submitAt: new Date("2026-12-17T08:05:00Z"),
      answers: {},
      reportText: "",
    });

    let n = 0;
    const ok = await sendWithRetry(payload, {
      storage,
      sleep: async () => {},
      fetchImpl: async () => {
        n++;
        if (n === 1) return { text: async () => "<html>error</html>" };
        return { text: async () => JSON.stringify({ duplicate: true }) };
      },
    });
    expect(ok).toBe(true);
    expect(n).toBe(2);
    expect(storage.getItem(pendingKey("att-dup-1"))).toBeNull();

    // timeout
    const timedOut = await sendWithRetry(payload, {
      storage,
      sleep: async () => {},
      timeoutMs: 10,
      fetchImpl: () => new Promise(() => {}),
    });
    expect(timedOut).toBe(false);
    expect(storage.getItem(pendingKey("att-dup-1"))).not.toBeNull();
  });

  it("retryPending يعيد إرسال معلقات هذا الاختبار فقط، يحدّث token، ويحافظ على attemptId ولا يكرر الجولة", async () => {
    const storage = makeMemoryStorage();
    const mine = {
      ...buildPayload({
        attemptId: "same-attempt-id",
        studentName: "رنا",
        startAt: new Date("2026-12-17T08:00:00Z"),
        submitAt: new Date("2026-12-17T08:05:00Z"),
        answers: {},
        reportText: "",
      }),
      token: "OLD_TOKEN",
    };
    storage.setItem(pendingKey("same-attempt-id"), JSON.stringify(mine));
    storage.setItem("pending:another-exam:keep-me", JSON.stringify({ attemptId: "keep-me" }));

    const sentBodies: string[] = [];
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      await new Promise((r) => setTimeout(r, 15));
      sentBodies.push(String(init.body));
      return { text: async () => JSON.stringify({ ok: true }) };
    });

    const [c1, c2] = await Promise.all([
      retryPending({ storage, sleep: async () => {}, fetchImpl: fetchMock }),
      retryPending({ storage, sleep: async () => {}, fetchImpl: fetchMock }),
    ]);

    expect(c1).toBe(1);
    expect(c2).toBe(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const parsed = JSON.parse(sentBodies[0]);
    expect(parsed.attemptId).toBe("same-attempt-id");
    expect(parsed.token).toBe(SHEETS_TOKEN);
    expect(storage.getItem(pendingKey("same-attempt-id"))).toBeNull();
    expect(storage.getItem("pending:another-exam:keep-me")).not.toBeNull();
  });
});

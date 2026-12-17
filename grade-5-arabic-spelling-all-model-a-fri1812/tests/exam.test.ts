import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
import { ALL_BRANCHES, BRANCH_LETTERS, QUESTIONS, TOTAL_BRANCHES, TOTAL_MARKS } from "../src/data";
import { BRANCH_MARKS, type Answers, type Branch } from "../src/data/types";
import { buildReport, formatDuration, lessonTotals } from "../src/lib/report";
import {
  describeStudentAnswer,
  gradeAll,
  gradeBranch,
  gradeLabel,
  isAnswered,
  normPickWord,
  normSpellingToken,
  tokenize,
} from "../src/lib/scoring";
import {
  ATTEMPTS_KEY,
  LAST_STATUS_KEY,
  MUTE_KEY,
  SESSION_KEY,
  TEACHER_KEY,
} from "../src/lib/storage";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  STATUS_AR,
  buildPayload,
  newAttemptId,
  pendingKey,
  retryPending,
  sendWithRetry,
  type StorageLike,
} from "../src/lib/submit";

const APP_DIR = path.resolve(__dirname, "..");
const SOURCE_DIR = path.resolve(APP_DIR, "..", "5th-Arabic-spelling-All-Model-A-FRI1812");

function makeMemoryStorage(): StorageLike & { dump: () => Record<string, string> } {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    key: (i: number) => Array.from(map.keys())[i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
    dump: () => Object.fromEntries(map.entries()),
  };
}

function buildPerfectAnswers(): Answers {
  const ans: Answers = {};
  for (const { b } of ALL_BRANCHES) {
    if (b.kind === "mcq") {
      ans[b.id] = b.correctIndex;
    } else if (b.kind === "fields") {
      ans[b.id] = b.fields.map((f) => f.correct);
    } else {
      const toks = tokenize(b.lines);
      const targets = new Set(b.correct.map(normPickWord));
      const idx: number[] = [];
      toks.forEach((t, i) => {
        if (targets.has(normPickWord(t.text))) idx.push(i);
      });
      ans[b.id] = idx;
    }
  }
  return ans;
}

function findBranch(id: string): Branch {
  const hit = ALL_BRANCHES.find((x) => x.b.id === id);
  if (!hit) throw new Error(`Branch not found: ${id}`);
  return hit.b;
}

describe("بنية الاختبار وسلامة المصدر", () => {
  it("يحافظ على معرّف الاختبار وعنوانه ومجموعه الفعلي (90 علامة لا 100)", () => {
    expect(EXAM_ID).toBe("grade-5-arabic-spelling-all-model-a-fri1812");
    expect(EXAM_TITLE).toBe("Grade 5 Arabic-spelling-All-Model-A-FRI1812");
    expect(QUESTIONS).toHaveLength(15);
    expect(TOTAL_BRANCHES).toBe(45);
    expect(BRANCH_MARKS).toBe(2);
    expect(TOTAL_MARKS).toBe(90);
    expect(BRANCH_LETTERS).toEqual(["أ", "ب", "ج"]);
  });

  it("ترقيم الأسئلة متسلسل ومعرّفات الفروع فريدة ومنتظمة", () => {
    const ids = new Set<string>();
    QUESTIONS.forEach((q, qi) => {
      expect(q.n).toBe(qi + 1);
      expect(q.branches).toHaveLength(3);
      expect(q.sources.length).toBeGreaterThan(0);
      q.branches.forEach((b, bi) => {
        expect(b.id).toBe(`q${q.n}b${bi + 1}`);
        expect(ids.has(b.id)).toBe(false);
        ids.add(b.id);
        expect(b.prompt.trim().length).toBeGreaterThan(0);
        expect(b.explanation.trim().length).toBeGreaterThan(0);
        expect(b.rule.trim().length).toBeGreaterThan(0);
      });
    });
    expect(ids.size).toBe(45);
  });

  it("جميع مفاتيح الإجابة وخياراتها وقوالبها وكلمات الاستخراج صالحة وفريدة", () => {
    for (const { b } of ALL_BRANCHES) {
      if (b.kind === "mcq") {
        expect(b.options).toHaveLength(4);
        expect(new Set(b.options).size).toBe(4);
        expect(b.correctIndex).toBeGreaterThanOrEqual(0);
        expect(b.correctIndex).toBeLessThan(b.options.length);
      } else if (b.kind === "fields") {
        expect(b.fields.length).toBeGreaterThan(0);
        b.fields.forEach((f) => {
          expect(new Set(f.options).size).toBe(f.options.length);
          expect(f.options).toContain(f.correct);
        });
        if (b.template) {
          const refs = Array.from(b.template.matchAll(/\{(\d+)\}/g)).map((m) => Number(m[1]));
          expect(refs).toHaveLength(b.fields.length);
          expect(new Set(refs).size).toBe(b.fields.length);
          for (let i = 1; i <= b.fields.length; i++) {
            expect(refs).toContain(i);
          }
        }
      } else {
        const toks = tokenize(b.lines);
        expect(toks.length).toBeGreaterThan(0);
        expect(b.correct.length).toBeGreaterThan(0);
        expect(new Set(b.correct.map(normPickWord)).size).toBe(b.correct.length);
        for (const w of b.correct) {
          const matches = toks.filter((t) => normPickWord(t.text) === normPickWord(w));
          expect(matches).toHaveLength(1);
        }
      }
    }
  });

  it("يحفظ التصميم الأصلي وملفات المصدر غير المعدّلة بايت مقابل بايت", () => {
    const unchanged = [
      "index.html",
      "tsconfig.json",
      "vite.config.ts",
      "src/index.css",
      "src/main.tsx",
      "src/utils/cn.ts",
      "src/lib/sound.ts",
      "src/data/builders.ts",
      "src/data/types.ts",
      "src/components/Icons.tsx",
      "src/components/ContactBar.tsx",
      "src/components/Welcome.tsx",
      "src/components/Quiz.tsx",
    ];
    for (const rel of unchanged) {
      const a = fs.readFileSync(path.join(APP_DIR, rel));
      const b = fs.readFileSync(path.join(SOURCE_DIR, rel));
      expect(a.equals(b), `File should match source byte-for-byte: ${rel}`).toBe(true);
    }
  });

  it("يطبّق التصحيحات الإملائية والتعليلية المؤكدة الستة دون بقاء الصيغ الخاطئة", () => {
    const q4b1 = findBranch("q4b1");
    expect(q4b1.explanation).toContain("اسم شرط غير جازم (ظرف زمان)");
    expect(q4b1.explanation).not.toContain("و«إذا» حرف");

    const q5b2 = findBranch("q5b2");
    expect(q5b2.explanation).toContain("فأصلها «لغةٌ» وتحوّلت تاؤها المربوطة إلى تاء مفتوحة");
    expect(q5b2.explanation).not.toContain("تاء مربوطة في وسط الكلمة");

    const q7b1 = findBranch("q7b1");
    expect(q7b1.explanation).toContain("الحركتان متماثلتان (فتحة)");
    expect(q7b1.explanation).not.toContain("فالفتحة هي الأقوى بينهما");

    const q9b1 = findBranch("q9b1");
    expect(q9b1.explanation).toContain("واو (ؤ) ثم تليها واو المدّ");
    expect(q9b1.explanation).not.toContain("والواو التي تحمل الهمزة تكفي");
    expect(q9b1.rule).toContain("واو (ؤ) تليها واو المدّ");
    expect(q9b1.rule).not.toContain("على واو واحدة");

    const q12b1 = findBranch("q12b1");
    expect(q12b1.explanation).toContain("فأصلها «صديقة» وفُتحت تاؤها المربوطة لاتصالها بالضمير");

    const q13b3 = findBranch("q13b3");
    expect(q13b3.explanation).toContain("«مرأبٌ»");
    expect(q13b3.explanation).not.toContain("«مأربٌ»");
  });

  it("لا يحتوي على أي تلميحات (hints) ولا يكشف كلمة مرور المعلم في الواجهة", () => {
    const rawData = JSON.stringify(QUESTIONS);
    expect(rawData).not.toMatch(/"hints?"\s*:/i);

    const studentFiles = [
      "src/components/Welcome.tsx",
      "src/components/Quiz.tsx",
      "src/components/Inputs.tsx",
      "src/components/SubmitReview.tsx",
    ];
    for (const rel of studentFiles) {
      const code = fs.readFileSync(path.join(APP_DIR, rel), "utf8");
      expect(code).not.toMatch(/\b(hint|hints|explanation|correctIndex)\b/i);
      expect(code).not.toMatch(/\.correct\b/);
      expect(code).not.toMatch(/\.rule\b/);
      expect(code).not.toContain("somer173");
    }

    const teacherCode = fs.readFileSync(path.join(APP_DIR, "src/components/Teacher.tsx"), "utf8");
    expect(teacherCode).toContain('const PASSWORD = "somer173"');
    // كلمة المرور في الثابت فقط وليست معروضة نصياً في JSX
    expect(teacherCode.split("somer173").length - 1).toBe(1);

    const html = fs.readFileSync(path.join(APP_DIR, "index.html"), "utf8");
    expect(html).toContain('lang="ar"');
    expect(html).toContain('dir="rtl"');
  });

  it("يستثني مجلد المصدر من النشر ويسجّل الاختبار في landing/exams.json بتاريخ ثابت", () => {
    const root = path.resolve(APP_DIR, "..");
    const deploy = fs.readFileSync(path.join(root, ".github/workflows/deploy.yml"), "utf8");
    const buildSh = fs.readFileSync(path.join(root, "landing/scripts/build-exams.sh"), "utf8");
    const examsJson = JSON.parse(fs.readFileSync(path.join(root, "landing/exams.json"), "utf8"));

    expect(deploy).toContain('"5th-Arabic-spelling-All-Model-A-FRI1812"');
    expect(buildSh).toContain('"5th-Arabic-spelling-All-Model-A-FRI1812"');

    const entry = examsJson.overrides[EXAM_ID];
    expect(entry).toEqual({
      grade: 5,
      semester: 1,
      subject: "arabic",
      title: EXAM_TITLE,
      addedAt: "17-12-2026",
    });
  });
});

describe("التصحيح التلقائي والعلامات الجزئية والتقدير", () => {
  it("يمنح 90 من 90 (100% — ممتاز) عند الإجابة الكاملة الصحيحة", () => {
    const perfect = buildPerfectAnswers();
    for (const { b } of ALL_BRANCHES) {
      expect(isAnswered(b, perfect[b.id])).toBe(true);
    }
    const s = gradeAll(perfect);
    expect(s.total).toBe(90);
    expect(s.max).toBe(90);
    expect(s.percent).toBe(100);
    expect(gradeLabel(s.percent)).toBe("ممتاز");
    expect(s.correct).toBe(45);
    expect(s.partial).toBe(0);
    expect(s.wrong).toBe(0);
    expect(s.blank).toBe(0);
  });

  it("يمنح 0 من 90 (0% — يحتاج إلى دعم) عند ترك جميع الأسئلة", () => {
    const s = gradeAll({});
    expect(s.total).toBe(0);
    expect(s.max).toBe(90);
    expect(s.percent).toBe(0);
    expect(gradeLabel(s.percent)).toBe("يحتاج إلى دعم");
    expect(s.blank).toBe(45);
  });

  it("يحسب العلامات الجزئية بدقة لفروع الحقول (fields) والاستخراج (pick)", () => {
    const q1b2 = findBranch("q1b2"); // حقلان: ت، ة
    expect(gradeBranch(q1b2, ["ت", ""]).marks).toBe(1);
    expect(gradeBranch(q1b2, ["ت", ""]).status).toBe("partial");
    expect(gradeBranch(q1b2, ["ت", "ه"]).marks).toBe(1);
    expect(gradeBranch(q1b2, ["ت", "ة"]).marks).toBe(2);

    const q7b2 = findBranch("q7b2"); // 4 حقول
    expect(gradeBranch(q7b2, ["فتحة", "", "", ""]).marks).toBe(0.5);
    expect(gradeBranch(q7b2, ["فتحة", "كسرة", "كسرة", "ألف"]).marks).toBe(1.5);

    const q4b2 = findBranch("q4b2"); // كلمتان صحيحتان: اللغاتِ (4)، المُنى (6)
    const toks = tokenize(q4b2.kind === "pick" ? q4b2.lines : []);
    const i1 = toks.findIndex((t) => t.text === "اللغاتِ");
    const i2 = toks.findIndex((t) => t.text === "المُنى");
    const iWrong = toks.findIndex((t) => t.text === "أمُّ");

    expect(gradeBranch(q4b2, [i1]).marks).toBe(1);
    expect(gradeBranch(q4b2, [i1, i1]).marks).toBe(1); // لا يحتسب التكرار مرتين
    expect(gradeBranch(q4b2, [i1, i2]).marks).toBe(2);
    expect(gradeBranch(q4b2, [i1, iWrong]).marks).toBe(0);
    expect(gradeBranch(q4b2, [i1, iWrong, 0, 1]).marks).toBe(0); // الحد الأدنى صفر
    expect(gradeBranch(q4b2, [i1, iWrong]).status).toBe("wrong");
  });

  it("يحافظ على دقة الفروق الإملائية والتشكيل ويطبع فقط Unicode NFC والمسافات والترقيم الطرفي", () => {
    const q5b2 = findBranch("q5b2");
    expect(gradeBranch(q5b2, ["نالة", "نالتُ"]).marks).toBe(1); // ضمة بدل سكون = خطأ
    expect(gradeBranch(q5b2, ["نالة", "نالتْ"]).marks).toBe(2);

    const q4b3 = findBranch("q4b3");
    expect(gradeBranch(q4b3, ["إ", "ا"]).marks).toBe(1); // إ !== أ
    expect(gradeBranch(q4b3, ["أ", "أ"]).marks).toBe(1); // أ !== ا

    expect(normSpellingToken("  مَسْؤُولُ  ")).toBe("مَسْؤُولُ");
    expect(normPickWord("بإصرارٍ،")).toBe("بإصرارٍ");
    expect(normPickWord("«مؤثِّراً»")).toBe("مؤثِّراً");
    expect(normSpellingToken("أ")).not.toBe(normSpellingToken("إ"));
    expect(normSpellingToken("ة")).not.toBe(normSpellingToken("ه"));
  });

  it("يطابق حدود التقدير المعتمدة بدقة", () => {
    expect(gradeLabel(100)).toBe("ممتاز");
    expect(gradeLabel(95)).toBe("ممتاز");
    expect(gradeLabel(94.9)).toBe("جيد جداً");
    expect(gradeLabel(85)).toBe("جيد جداً");
    expect(gradeLabel(84.9)).toBe("جيد");
    expect(gradeLabel(75)).toBe("جيد");
    expect(gradeLabel(74.9)).toBe("مقبول");
    expect(gradeLabel(65)).toBe("مقبول");
    expect(gradeLabel(64.9)).toBe("ضعيف");
    expect(gradeLabel(50)).toBe("ضعيف");
    expect(gradeLabel(49.9)).toBe("يحتاج إلى دعم");
    expect(gradeLabel(0)).toBe("يحتاج إلى دعم");
  });

  it("يصف إجابة الطالبة لشاشة المراجعة دون كشف التصحيح أو الإجابة الصحيحة", () => {
    const q1b1 = findBranch("q1b1");
    expect(describeStudentAnswer(q1b1, undefined)).toBe("—");
    expect(describeStudentAnswer(q1b1, 0)).toBe("A) تلميذاتٌ");
    expect(describeStudentAnswer(q1b1, 0)).not.toContain("شجرة");
  });
});

describe("عزل التخزين والتقرير النصي وتكامل Google Sheets (Mock Fetch)", () => {
  it("يعزل جميع مفاتيح التخزين باستخدام EXAM_ID", () => {
    for (const k of [SESSION_KEY, ATTEMPTS_KEY, MUTE_KEY, TEACHER_KEY, LAST_STATUS_KEY, PENDING_PREFIX]) {
      expect(k).toContain(EXAM_ID);
      expect(k).not.toContain("imla5.");
    }
    expect(pendingKey("abc-123")).toBe(`pending:${EXAM_ID}:abc-123`);
  });

  it("يبني تقريراً نصياً حتمياً وحمولة تطابق عقد grade5-math-unit1 حرفياً", () => {
    const answers = buildPerfectAnswers();
    const startAt = new Date("2026-12-17T10:00:00.000Z");
    const submitAt = new Date("2026-12-17T10:12:35.000Z");
    const attemptId = newAttemptId();
    const reportText = buildReport("طالبة تجريبية", answers, { startAt, submitAt });
    const payload = buildPayload({
      attemptId,
      studentName: "طالبة تجريبية",
      startAt,
      submitAt,
      answers,
      reportText,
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
    expect(payload.attemptId).toBe(attemptId);
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examTitle).toBe(EXAM_TITLE);
    expect(payload.elapsedSec).toBe(755);
    expect(formatDuration(755)).toBe("00:12:35");

    expect(payload.summary).toEqual({
      total: 90,
      max: 90,
      percentage: 100,
      gradeLabel: "ممتاز",
      fullQuestions: 15,
      partialQuestions: 0,
      wrongQuestions: 0,
      correctSubparts: 45,
      partialSubparts: 0,
      wrongSubparts: 0,
      unansweredSubparts: 0,
    });

    expect(payload.lessons).toEqual(lessonTotals(gradeAll(answers)));
    expect(payload.lessons.length).toBeGreaterThan(0);
    // السؤال 2 يشير إلى «السمكة الذهبية» مرتين؛ يجب ألا يُحتسب مرتين في الدرس نفسه
    const fish = payload.lessons.find((l) => l.title === "السمكة الذهبية");
    expect(fish).toEqual({ title: "السمكة الذهبية", awarded: 24, max: 24 });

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
    expect(payload.details[0].status).toBe(STATUS_AR.correct);
    expect(payload.reportText).toBe(reportText);
    expect(reportText).toContain("طالبة تجريبية");
    expect(reportText).toContain(EXAM_TITLE);
    expect(reportText).toContain("90 من 90");
    expect(reportText).toContain("ممتاز");
    expect(reportText).toContain("00:12:35");
  });

  it("يرسل عبر text/plain;charset=utf-8 بمهلة 30ث و3 محاولات وتأخير 2ث ثم 5ث ويحفظ الفاشل ويعيده بنفس attemptId", async () => {
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);

    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    try {
      const storage = makeMemoryStorage();
      // مفتاح معلّق لاختبار آخر يجب ألا يُمسّ
      storage.setItem("pending:other-exam:keep-me", JSON.stringify({ attemptId: "keep-me" }));

      const startAt = new Date("2026-12-17T10:00:00.000Z");
      const submitAt = new Date("2026-12-17T10:05:00.000Z");
      const payload = buildPayload({
        attemptId: "test-attempt-001",
        studentName: "طالبة تجريبية",
        startAt,
        submitAt,
        answers: {},
        reportText: buildReport("طالبة تجريبية", {}, { startAt, submitAt }),
      });

      const delays: number[] = [];
      const calls: { url: string; headers: HeadersInit | undefined; method: string | undefined; body: string }[] = [];
      const failFetch = async (url: string, init: RequestInit) => {
        calls.push({ url, headers: init.headers, method: init.method, body: String(init.body) });
        throw new Error("network down");
      };

      const ok1 = await sendWithRetry(payload, {
        fetchImpl: failFetch,
        storage,
        sleep: async (ms) => {
          delays.push(ms);
        },
      });
      expect(ok1).toBe(false);
      expect(calls).toHaveLength(3);
      expect(delays).toEqual([2000, 5000]);
      expect(calls[0].url).toBe(SHEETS_URL);
      expect(calls[0].method).toBe("POST");
      expect(calls[0].headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
      expect(JSON.parse(calls[0].body).attemptId).toBe("test-attempt-001");
      expect(storage.getItem(pendingKey("test-attempt-001"))).not.toBeNull();

      // إعادة الإرسال التلقائية تقبل duplicate:true أو ok:true وتحذف المفتاح وتُبقي الاختبارات الأخرى
      const retriedIds: string[] = [];
      const okFetch = async (_url: string, init: RequestInit) => {
        const parsed = JSON.parse(String(init.body));
        retriedIds.push(parsed.attemptId);
        expect(parsed.token).toBe(SHEETS_TOKEN);
        return { text: async () => JSON.stringify({ duplicate: true }) };
      };
      const sent = await retryPending({ fetchImpl: okFetch, storage, sleep: async () => {} });
      expect(sent).toBe(1);
      expect(retriedIds).toEqual(["test-attempt-001"]);
      expect(storage.getItem(pendingKey("test-attempt-001"))).toBeNull();
      expect(storage.getItem("pending:other-exam:keep-me")).not.toBeNull();

      // اختبار انتهاء المهلة (Abort)
      let aborted = false;
      const hangFetch = (_url: string, init: RequestInit) =>
        new Promise<{ text: () => Promise<string> }>((_resolve, reject) => {
          init.signal?.addEventListener("abort", () => {
            aborted = true;
            reject(new Error("aborted"));
          });
        });
      const okTimeout = await sendWithRetry(payload, {
        fetchImpl: hangFetch,
        storage,
        sleep: async () => {},
        timeoutMs: 25,
      });
      expect(okTimeout).toBe(false);
      expect(aborted).toBe(true);

      // لا تسجيل لبيانات الطالبات في console
      expect(logSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
      expect(errSpy).not.toHaveBeenCalled();
    } finally {
      logSpy.mockRestore();
      warnSpy.mockRestore();
      errSpy.mockRestore();
    }
  });
});

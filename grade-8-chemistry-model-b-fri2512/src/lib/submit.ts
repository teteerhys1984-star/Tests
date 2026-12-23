/* إرسال نتيجة الطالب إلى سجلّ المعلم (Google Apps Script يكتب في Google Sheets).
   العقد نفسه في الاختبار المرجعي grade5-math-unit1: أسماء الحقول وبنيتها، والنوع text/plain،
   ومهلة 30 ثانية، و3 محاولات بفاصل 2 ثم 5 ثوانٍ، وحفظ المعلّق بالمفتاح pending:<EXAM_ID>:<attemptId>.
   لا يكتب هذا الملف شيئاً في console: بيانات الطلاب لا تُسجَّل. */
import { EXAM_ID, SHEET_TITLE, SHEETS_TOKEN, SHEETS_URL } from "@/config";
import { PART_LABELS, QUESTIONS } from "@/data/quiz";
import {
  buildReport,
  describeStudentAnswer,
  plainSci,
  type AnswerMap,
  type ExamResult,
} from "@/lib/grading";

/* ---------------------------------------------------------------- الحمولة */

export interface AttemptMeta {
  attemptId: string;
  startAt: string;
  submitAt: string;
  elapsedSec: number;
}

export type PayloadSummary = {
  total: number;
  max: number;
  percentage: number;
  gradeLabel: string;
  fullQuestions: number;
  partialQuestions: number;
  wrongQuestions: number;
  correctSubparts: number;
  partialSubparts: number;
  wrongSubparts: number;
  unansweredSubparts: number;
};
export type PayloadLesson = { title: string; awarded: number; max: number };
export type PayloadDetail = {
  q: number;
  qTitle: string;
  lessons: string;
  label: string;
  status: string;
  awarded: number;
  marks: number;
  studentAnswer: string;
  correctAnswer: string;
};
export type SubmissionPayload = {
  token: string;
  attemptId: string;
  examId: string;
  examTitle: string;
  studentName: string;
  startAt: string;
  submitAt: string;
  elapsedSec: number;
  summary: PayloadSummary;
  lessons: PayloadLesson[];
  details: PayloadDetail[];
  reportText: string;
};

/** معرّف فريد للمحاولة؛ يتجاهل الخادم تكراره، فإعادة إرسال المحاولة نفسها آمنة. */
export function newAttemptId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  } catch {
    /* سياق غير آمن: نستعمل البديل أدناه */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

export function gradeLabel(p: number): string {
  if (p >= 95) return "ممتاز";
  if (p >= 85) return "جيد جداً";
  if (p >= 75) return "جيد";
  if (p >= 65) return "مقبول";
  if (p >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

const round = (n: number) => Math.round(n * 100) / 100;

/** يعزل الصيغ والرموز اللاتينية بعلامة LRM داخل الخلايا النصية. */
function isolateLatin(text: string): string {
  return text.replace(
    /[A-Za-z][A-Za-z0-9()+\-−=×^·₀-₉⁰-⁹]*/g,
    (run) => `\u200e${run}\u200e`,
  );
}

const lessonRank = (title: string): number => {
  if (title.includes("الأول")) return 1;
  if (title.includes("الثاني")) return 2;
  if (title.includes("الثالث")) return 3;
  if (title.includes("الرابع")) return 4;
  return 99;
};

/** كل الأرقام من دوالّ التصحيح نفسها، فتطابق صفحة النتيجة وملف TXT. */
export function buildPayload(args: {
  name: string;
  answers: AnswerMap;
  result: ExamResult;
  meta: AttemptMeta;
}): SubmissionPayload {
  const { name, answers, result, meta } = args;
  const percentage = result.percent;

  const perQuestion = QUESTIONS.map((q) => {
    const parts = q.parts.map((p) => result.parts.find((r) => r.partId === p.id)!);
    return {
      awarded: round(parts.reduce((s, r) => s + r.score, 0)),
      max: q.parts.reduce((s, p) => s + p.marks, 0),
    };
  });
  const full = perQuestion.filter((x) => x.awarded >= x.max).length;
  const zero = perQuestion.filter((x) => x.awarded <= 0).length;

  const lessonTitles = [...new Set(QUESTIONS.flatMap((q) => q.parts.map((p) => p.source.lesson)))].sort(
    (a, b) => lessonRank(a) - lessonRank(b),
  );
  const lessons: PayloadLesson[] = lessonTitles.map((title) => {
    const own = QUESTIONS.flatMap((q) => q.parts)
      .filter((p) => p.source.lesson === title)
      .map((p) => result.parts.find((r) => r.partId === p.id)!);
    return {
      title,
      awarded: round(own.reduce((s, r) => s + r.score, 0)),
      max: own.reduce((s, r) => s + r.marks, 0),
    };
  });

  return {
    token: SHEETS_TOKEN,
    attemptId: meta.attemptId,
    examId: EXAM_ID,
    examTitle: SHEET_TITLE,
    studentName: name,
    startAt: meta.startAt,
    submitAt: meta.submitAt,
    elapsedSec: meta.elapsedSec,
    summary: {
      total: result.total,
      max: result.totalMarks,
      percentage,
      gradeLabel: gradeLabel(percentage),
      fullQuestions: full,
      partialQuestions: perQuestion.length - full - zero,
      wrongQuestions: zero,
      correctSubparts: result.parts.filter((p) => p.fullyCorrect).length,
      partialSubparts: result.parts.filter((p) => p.answered && !p.fullyCorrect && p.score > 0).length,
      wrongSubparts: result.parts.filter((p) => p.answered && p.score <= 0).length,
      unansweredSubparts: result.parts.filter((p) => !p.answered).length,
    },
    lessons,
    details: QUESTIONS.flatMap((q, qi) =>
      q.parts.map((part, pi) => {
        const graded = result.parts.find((r) => r.partId === part.id)!;
        const status = !graded.answered
          ? "لم يُجب"
          : graded.fullyCorrect
            ? "إجابة صحيحة"
            : graded.score > 0
              ? "إجابة صحيحة جزئياً"
              : "إجابة خاطئة";
        return {
          q: qi + 1,
          qTitle: `السؤال ${qi + 1}`,
          lessons: part.source.lesson,
          label: PART_LABELS[pi] ?? String(pi + 1),
          status,
          awarded: graded.score,
          marks: graded.marks,
          studentAnswer: isolateLatin(
            graded.answered ? plainSci(describeStudentAnswer(part, answers[part.id])) : "لم يُجب",
          ),
          correctAnswer: isolateLatin(plainSci(part.answerText)),
        };
      }),
    ),
    reportText: buildReport(name, result, answers),
  };
}

/* ---------------------------------------------------------------- الإرسال */

/** الانتظار قبل المحاولة الثانية ثم الثالثة (3 محاولات في المجموع) */
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
export const ATTEMPT_TIMEOUT_MS = 30000;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
export const pendingKey = (attemptId: string) => PENDING_PREFIX + attemptId;

export type FetchLike = (url: string, init: RequestInit) => Promise<Pick<Response, "text">>;
export type StorageLike = Pick<Storage, "length" | "key" | "getItem" | "setItem" | "removeItem">;
/** بدائل تُحقن في الاختبارات؛ في التطبيق تُستعمل fetch و localStorage */
export type SendOptions = {
  fetchImpl?: FetchLike;
  storage?: StorageLike | null;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
};

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** النجاح فقط إذا قُرئ ردّ الخادم وفيه ok:true، أو duplicate:true (المحاولة مسجّلة عنده من قبل) */
function isAccepted(data: unknown): boolean {
  if (typeof data !== "object" || data === null) return false;
  const reply = data as { ok?: unknown; duplicate?: unknown };
  return reply.ok === true || reply.duplicate === true;
}

/** محاولة واحدة. text/plain مقصود: application/json يستدعي طلب CORS تمهيدياً لا يجيب عنه Apps Script. */
async function postOnce(body: string, opts: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const doFetch: FetchLike = opts.fetchImpl ?? ((url, init) => fetch(url, init));
    const abort = typeof AbortController === "function" ? new AbortController() : null;
    const reply = doFetch(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
      redirect: "follow",
      ...(abort ? { signal: abort.signal } : {}),
    }).then((response) => response.text());
    reply.catch(() => {}); /* إن انتهت المهلة أولاً فلا يبقى رفض غير معالَج */
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        abort?.abort();
        reject(new Error("timeout"));
      }, opts.timeoutMs ?? ATTEMPT_TIMEOUT_MS);
    });
    return isAccepted(JSON.parse(await Promise.race([reply, timeout])));
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function deliver(payload: SubmissionPayload, opts: SendOptions): Promise<boolean> {
  const body = JSON.stringify(payload);
  const sleep = opts.sleep ?? wait;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt - 1]);
    if (await postOnce(body, opts)) return true;
  }
  return false;
}

/* كل وصول إلى التخزين محميّ: التطبيق يعمل طبيعياً إن كان معطَّلاً أو ممتلئاً */
function withStorage<T>(opts: SendOptions, fallback: T, use: (storage: StorageLike) => T): T {
  try {
    const storage = opts.storage !== undefined ? opts.storage : typeof localStorage === "undefined" ? null : localStorage;
    return storage ? use(storage) : fallback;
  } catch {
    return fallback;
  }
}

export const isPending = (attemptId: string, opts: SendOptions = {}) =>
  withStorage(opts, false, (storage) => storage.getItem(pendingKey(attemptId)) !== null);

/** إرسال واحد جارٍ لكل محاولة، فلا يتوازى الزر وإعادة الإرسال التلقائية على المحاولة نفسها */
const inFlight = new Map<string, Promise<SendStatus>>();

export type SendStatus = "sending" | "success" | "failed";

/** تُحفظ الحمولة معلّقة قبل الإرسال كي لا تضيع إن أُغلقت الصفحة، وتُحذف بعد تأكيد الاستلام. لا ترمي خطأً. */
export function sendSubmission(payload: SubmissionPayload, opts: SendOptions = {}): Promise<SendStatus> {
  const id = payload.attemptId;
  const running = inFlight.get(id);
  if (running) return running;
  withStorage(opts, undefined, (storage) => storage.setItem(pendingKey(id), JSON.stringify(payload)));
  const job = deliver(payload, opts)
    .catch(() => false)
    .then((ok): SendStatus => {
      inFlight.delete(id);
      if (!ok) return "failed";
      withStorage(opts, undefined, (storage) => storage.removeItem(pendingKey(id)));
      return "success";
    });
  inFlight.set(id, job);
  return job;
}

/** عند فتح الاختبار: يعيد بصمت إرسال ما بقي معلّقاً لهذا الاختبار وحده. يعيد عدد ما نجح. */
export async function retryPending(opts: SendOptions = {}): Promise<number> {
  const keys = withStorage<string[]>(opts, [], (storage) =>
    Array.from({ length: storage.length }, (_, i) => storage.key(i)).filter(
      (name): name is string => name !== null && name.startsWith(PENDING_PREFIX),
    ),
  );
  let sent = 0;
  for (const name of keys) {
    const payload = withStorage<SubmissionPayload | null>(opts, null, (storage) => {
      const data = JSON.parse(storage.getItem(name) ?? "null") as SubmissionPayload | null;
      return data && pendingKey(data.attemptId) === name ? data : null;
    });
    if (payload && (await sendSubmission(payload, opts)) === "success") sent += 1;
  }
  return sent;
}

/**
 * تنفيذ محلي لواجهات /api/* في المصدر (الخادم) داخل التطبيق المستقل:
 * التخزين في localStorage معزول باسم EXAM_ID، وبوابة المعلم بالجلسة المحلية.
 * الأشكال مطابقة لاستجابات مسارات المصدر حتى لا تتغير واجهة TeacherPortal.
 */
import { STORAGE_KEYS, TEACHER_PASSWORD } from "@/config";
import { roundScore } from "@/lib/arabic-normalize";
import { EXAM_META, getFullQuestions } from "@/lib/exam-data";
import { gradeExam } from "@/lib/grader";
import type {
  AttemptSummary,
  GradedAttempt,
  StudentAnswers,
} from "@/lib/types";

export interface LocalResponse {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}

function respond(status: number, body: unknown): LocalResponse {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

interface StoredAttempt {
  localId: number;
  attemptId: string;
  result: GradedAttempt;
  sendStatus: "pending" | "sending" | "success" | "failed";
}

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين غير متاح أو ممتلئ */
  }
}

function loadAttempts(): StoredAttempt[] {
  return readJson<StoredAttempt[]>(STORAGE_KEYS.archive) ?? [];
}

function saveAttempts(list: StoredAttempt[]): void {
  writeJson(STORAGE_KEYS.archive, list);
}

function generateAttemptCode(): string {
  const digits = Math.floor(100000 + Math.random() * 900000);
  const bytes = new Uint8Array(2);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    bytes[0] = Math.floor(Math.random() * 256);
    bytes[1] = Math.floor(Math.random() * 256);
  }
  const tail = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return `AR5F2-${digits}-${tail}`;
}

function isTeacherAuthenticated(): boolean {
  try {
    return window.sessionStorage.getItem(STORAGE_KEYS.teacherSession) === "1";
  } catch {
    return false;
  }
}

/** تحديث حالة إرسال المحاولة إلى Google Sheets (بعد نجاح/فشل sendWithRetry). */
export function setAttemptSendStatus(
  attemptId: string,
  sendStatus: StoredAttempt["sendStatus"]
): void {
  const list = loadAttempts().map((a) =>
    a.attemptId === attemptId ? { ...a, sendStatus } : a
  );
  saveAttempts(list);
}

function teacherDataBody(): unknown {
  const attempts: AttemptSummary[] = loadAttempts()
    .slice()
    .reverse()
    .map((a) => ({
      id: a.localId,
      attemptCode: a.result.attemptCode,
      studentName: a.result.studentName,
      totalScore: a.result.totalScore,
      maxScore: a.result.maxScore,
      percentage:
        a.result.maxScore > 0
          ? roundScore((a.result.totalScore / a.result.maxScore) * 100)
          : 0,
      readingScore: a.result.readingScore,
      grammarScore: a.result.grammarScore,
      dictationScore: a.result.dictationScore,
      correctCount: a.result.correctCount,
      partialCount: a.result.partialCount,
      wrongCount: a.result.wrongCount,
      unansweredCount: a.result.unansweredCount,
    }));
  return {
    meta: EXAM_META,
    questions: getFullQuestions(),
    attempts,
  };
}

function findAttempt(code: string): StoredAttempt | undefined {
  return loadAttempts().find((a) => a.result.attemptCode === code);
}

/**
 * بديل fetch لمسارات التطبيق المحلية. تُسلَّم نفس أشكال JSON
 * التي كان الخادم في المصدر يعيدها، فتبقى مكوّنات الواجهة كما هي.
 */
export async function apiFetch(
  input: string,
  init?: RequestInit
): Promise<LocalResponse> {
  const url = input.split("?")[0];
  const method = (init?.method ?? "GET").toUpperCase();

  if (url === "/api/attempts" && method === "POST") {
    interface AttemptsPostBody {
      studentName?: unknown;
      answers?: unknown;
      attemptId?: unknown;
    }
    let body: AttemptsPostBody | null = null;
    try {
      body = JSON.parse(String(init?.body ?? "{}")) as AttemptsPostBody;
    } catch {
      body = null;
    }
    const studentName = typeof body?.studentName === "string" ? body.studentName.trim() : "";
    if (studentName.length < 2) {
      return respond(400, {
        error: "يرجى إدخال اسم الطالب (حرفين على الأقل).",
      });
    }
    if (studentName.length > 120) {
      return respond(400, { error: "اسم الطالب طويل جداً." });
    }
    const answers: StudentAnswers =
      body?.answers && typeof body.answers === "object" && !Array.isArray(body.answers)
        ? (body.answers as StudentAnswers)
        : {};
    const attemptCode = generateAttemptCode();
    const result = gradeExam(attemptCode, studentName, answers);
    const attemptId =
      typeof body?.attemptId === "string" && body.attemptId
        ? body.attemptId
        : attemptCode;
    const list = loadAttempts();
    const localId = list.reduce((m, a) => Math.max(m, a.localId), 0) + 1;
    saveAttempts([
      ...list,
      { localId, attemptId, result, sendStatus: "pending" },
    ]);
    return respond(201, { attemptCode, result });
  }

  const attemptMatch = url.match(/^\/api\/attempts\/([^/]+)$/);
  if (attemptMatch && method === "GET") {
    const code = decodeURIComponent(attemptMatch[1]).trim();
    const found = findAttempt(code);
    if (!found) {
      return respond(404, { error: "لم يتم العثور على نتيجة لهذا الرمز." });
    }
    return respond(200, { result: found.result });
  }

  if (url === "/api/teacher/login" && method === "POST") {
    let password = "";
    try {
      const body = JSON.parse(String(init?.body ?? "{}")) as { password?: unknown };
      password = typeof body.password === "string" ? body.password : "";
    } catch {
      password = "";
    }
    if (!password) {
      return respond(400, { error: "يرجى إدخال كلمة المرور." });
    }
    if (password !== TEACHER_PASSWORD) {
      return respond(401, { error: "كلمة المرور غير صحيحة." });
    }
    try {
      window.sessionStorage.setItem(STORAGE_KEYS.teacherSession, "1");
    } catch {
      /* تجاهل */
    }
    return respond(200, { ok: true });
  }

  if (url === "/api/teacher/logout" && method === "POST") {
    try {
      window.sessionStorage.removeItem(STORAGE_KEYS.teacherSession);
    } catch {
      /* تجاهل */
    }
    return respond(200, { ok: true });
  }

  if (url === "/api/teacher/data" && method === "GET") {
    if (!isTeacherAuthenticated()) {
      return respond(401, {
        error: "غير مصرح بالدخول. يرجى إدخال كلمة مرور المعلم.",
      });
    }
    return respond(200, teacherDataBody());
  }

  const teacherAttemptMatch = url.match(/^\/api\/teacher\/attempts\/([^/]+)$/);
  if (teacherAttemptMatch) {
    if (!isTeacherAuthenticated()) {
      return respond(401, { error: "غير مصرح." });
    }
    const code = decodeURIComponent(teacherAttemptMatch[1]).trim();
    const found = findAttempt(code);
    if (!found) {
      return respond(404, { error: "المحاولة غير موجودة." });
    }
    if (method === "DELETE") {
      saveAttempts(loadAttempts().filter((a) => a.result.attemptCode !== code));
      return respond(200, { ok: true, deleted: code });
    }
    return respond(200, { result: found.result });
  }

  return respond(404, { error: "مسار غير معروف." });
}

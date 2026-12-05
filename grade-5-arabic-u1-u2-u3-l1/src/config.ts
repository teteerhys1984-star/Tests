/**
 * هوية الاختبار وإعدادات الإرسال إلى Google Sheets.
 *
 * EXAM_ID فريد ويطابق اسم مجلد النشر، ويعزل كل مفاتيح localStorage وقائمة
 * المحاولات المعلّقة (`pending:<EXAM_ID>:<attemptId>`) عن بقية اختبارات المنصة.
 *
 * SHEETS_URL و SHEETS_TOKEN هما نفس العقد المستخدم في `grade5-math-unit1/src/config.ts`
 * وبقية الاختبارات المنشورة، دون أي تغيير في الأسماء أو البنية.
 */
export const EXAM_ID = "grade-5-arabic-u1-u2-u3-l1";
export const EXAM_TITLE = "Grade 5 Arabic U1&U2&U3L1";
export const EXAM_GRADE = 5;
export const EXAM_SEMESTER = 1;
export const EXAM_SUBJECT = "arabic";

/**
 * تاريخ الإضافة الثابت (DD-MM-YYYY). يُقرأ منه وسم
 * <meta name="exam-added-at"> في صفحة النشر، ولا يتغيّر مع إعادة البناء،
 * وهو نفسه المسجّل في landing/exams.json (آلية addedAt المعتمدة).
 */
export const EXAM_ADDED_AT = "05-12-2026";

export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

/** كلمة مرور بوابة المعلم (حاجز واجهة تعليمي في المتصفح فقط). */
export const TEACHER_PASS = "somer173";

/** مدة الاختبار كما في المصدر: 40 دقيقة. */
export const DURATION_SEC = 40 * 60;

/* ---------- مفاتيح التخزين المعزولة بهذا الاختبار فقط ---------- */
export const STORAGE_KEYS = {
  /** المحاولة الجارية (تحفظ تلقائيًا مع كل إجابة). */
  current: `exam:${EXAM_ID}:v1`,
  /** أرشيف المحاولات المسلّمة على هذا الجهاز (لواجهة المعلم). */
  archive: `exam:${EXAM_ID}:attempts:v1`,
  /** تفضيلات الواجهة (كتم الصوت). */
  settings: `exam:${EXAM_ID}:settings:v1`,
} as const;

/** بادئة المحاولات المعلّقة: pending:<EXAM_ID>:<attemptId> */
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;

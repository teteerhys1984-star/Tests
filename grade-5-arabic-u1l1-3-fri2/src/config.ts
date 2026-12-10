/** هوية الاختبار وإعدادات الإرسال المعتمدة في المنصة. */
export const EXAM_ID = "grade-5-arabic-u1l1-3-fri2";
export const EXAM_TITLE = "Grade 5 Arabic U1L1-3-FRI2";
export const EXAM_GRADE = 5;
export const EXAM_SEMESTER = 1;
export const EXAM_SUBJECT = "arabic";
export const EXAM_ADDED_AT = "10-12-2026";
export const SOURCE_FOLDER = "5th-Arabic-U1L1L3-FRI2";

/** نفس عقد Google Sheets المستخدم في الاختبار المرجعي grade5-math-unit1. */
export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";
export const TEACHER_PASSWORD = "somer173";

/** كل مفاتيح هذا الاختبار معزولة باسم EXAM_ID. */
export const STORAGE_KEYS = {
  draft: `exam:${EXAM_ID}:draft:v1`,
  lastResult: `exam:${EXAM_ID}:result:v1`,
  muted: `exam:${EXAM_ID}:muted:v1`,
  archive: `exam:${EXAM_ID}:attempts:v1`,
  lastPayload: `exam:${EXAM_ID}:last-payload:v1`,
  teacherSession: `exam:${EXAM_ID}:teacher:v1`,
} as const;

export const PENDING_PREFIX = `pending:${EXAM_ID}:`;

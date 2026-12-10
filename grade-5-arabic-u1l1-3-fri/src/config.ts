/** هوية الاختبار وإعدادات الإرسال المعتمدة في المنصة. */
export const EXAM_ID = "grade-5-arabic-u1l1-3-fri";
export const EXAM_TITLE = "Grade 5 Arabic U1L1-3-FRI";
export const EXAM_GRADE = 5;
export const EXAM_SEMESTER = 1;
export const EXAM_SUBJECT = "arabic";
export const EXAM_ADDED_AT = "09-12-2026";
export const SOURCE_FOLDER = "5th-Arabic-U1L1-3-FRI";

/** نفس عقد Google Sheets المستخدم في grade5-math-unit1 وبقية الاختبارات. */
export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";
export const TEACHER_PASSWORD = "somer173";

/** كل مفاتيح هذا الاختبار معزولة باسم EXAM_ID. */
export const STORAGE_KEYS = {
  current: `exam:${EXAM_ID}:v1`,
  result: `exam:${EXAM_ID}:result:v1`,
  archive: `exam:${EXAM_ID}:attempts:v1`,
  lastPayload: `exam:${EXAM_ID}:last-payload:v1`,
  settings: `exam:${EXAM_ID}:settings:v1`,
  teacherSession: `exam:${EXAM_ID}:teacher:v1`,
} as const;

export const PENDING_PREFIX = `pending:${EXAM_ID}:`;

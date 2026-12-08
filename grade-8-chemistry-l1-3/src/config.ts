/**
 * هوية الاختبار وثوابته.
 *
 * EXAM_ID فريد لهذا الاختبار ولا يُعاد استخدامه في أي اختبار آخر؛
 * تُبنى عليه كل مفاتيح التخزين المحلي ومفتاح الحمولة المعلّقة، فيبقى
 * تخزين هذا الاختبار معزولاً تماماً عن بقية الاختبارات في المنصة.
 */
export const EXAM_ID = "grade-8-chemistry-l1-3";
export const EXAM_TITLE = "Grade 8 ChemistryL1-3";
export const TEACHER_PASSWORD = "somer173";

export const STORAGE_KEY = `${EXAM_ID}.state.v1`;
export const ATTEMPTS_KEY = `${EXAM_ID}.attempts.v1`;
export const PREFS_KEY = `${EXAM_ID}.prefs.v1`;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
export const RECEIPT_PREFIX = `sent:${EXAM_ID}:`;

/** نفس نقطة الاستقبال والرمز المعتمَدين في grade5-math-unit1 (عقد الإرسال نفسه). */
export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

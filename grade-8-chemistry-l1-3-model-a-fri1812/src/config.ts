/**
 * إعدادات الاختبار المستقل وعقد الإرسال إلى Google Sheets (مطابق للاختبار المرجعي grade5-math-unit1).
 */
export const EXAM_ID = "grade-8-chemistry-l1-3-model-a-fri1812";
export const EXAM_TITLE = "Grade 8 Chemistry L1-3-Model-A-FRI1812";
export const EXAM_SUBTITLE_AR = "اختبار الكيمياء – الصف الثامن – الوحدة الأولى – الدروس 1 و2 و3";
export const ADDED_AT = "16-12-2026";

export const TEACHER_PASSWORD = "somer173";

export const CONTACT_NAME = "المهندس سومر شاهين";
export const CONTACT_PHONE = "0930215022";
export const CONTACT_WHATSAPP = "https://wa.me/963930215022";

/** مفاتيح التخزين المحلي المعزولة بالكامل بوسم EXAM_ID */
export const STORAGE_KEYS = {
  session: `progress:${EXAM_ID}:v1`,
  attempts: `attempts:${EXAM_ID}:v1`,
  muted: `mute:${EXAM_ID}:v1`,
  teacherSession: `teacher:${EXAM_ID}:v1`,
  probe: `probe:${EXAM_ID}:v1`,
} as const;

export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
export const RECEIPT_PREFIX = `sent:${EXAM_ID}:`;

/** نفس عنوان Apps Script والرمز في الاختبار المرجعي grade5-math-unit1 */
export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

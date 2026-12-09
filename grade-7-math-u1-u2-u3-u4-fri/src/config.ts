/** هوية الاختبار وتكامل Google Sheets الخاصة بهذا الاختبار فقط. */
export const EXAM_ID = "grade-7-math-u1-u2-u3-u4-fri";
export const EXAM_TITLE = "Grade 7 Math U1U2U3U4-FRI";
export const EXAM_ADDED_AT = "09-12-2026";
export const TEACHER_PASSWORD = "somer173";

/** مفاتيح التخزين المحلي معزولة باسم EXAM_ID حتى لا تتداخل مع أي اختبار آخر. */
export const STORAGE_KEYS = {
  attempt: `${EXAM_ID}:attempt:v1`,
  attempts: `${EXAM_ID}:attempts:v1`,
  sound: `${EXAM_ID}:sound:v1`,
} as const;

// نفس نقطة النهاية والرمز المعتمدان في grade5-math-unit1؛ لا يُعدّ الإرسال مقبولًا
// إلا بردّ JSON يؤكد { ok: true } أو { duplicate: true }.
export const SHEETS_URL = "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

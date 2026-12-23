/**
 * إعدادات الاختبار المستقل والإرسال إلى Google Sheets.
 * EXAM_ID تُبنى منه مفاتيح الحفظ المحلي وبادئة الإرسالات المعلّقة، فلا تداخل مع أي اختبار آخر.
 * العنوان والرمز هما نفسهما في الاختبار المرجعي grade5-math-unit1.
 */
export const EXAM_ID = "grade-7-chemistry-model-a-fri2512";
export const EXAM_TITLE = "Grade 7 Chemistry-Model-A-FRI2512";
export const LESSON_TITLE = "الوحدة الرابعة – الدرس الأول: الذرّة";

export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

export const STORAGE_KEYS = {
  session: `${EXAM_ID}:session:v1`,
  tab: `${EXAM_ID}:tab:v1`,
} as const;

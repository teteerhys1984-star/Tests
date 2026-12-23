/* إعدادات الاختبار المستقل والإرسال إلى Google Sheets.
   EXAM_ID يميّز هذا الاختبار: تُبنى منه مفاتيح الحفظ المحلي وبادئة الإرسالات المعلّقة.
   العنوان والرمز هما نفسهما في الاختبار المرجعي grade5-math-unit1. */
export const EXAM_ID = 'grade-8-chemistry-model-b-fri2512'
export const SHEET_TITLE = 'Grade 8 Chemistry-Model-B-FRI2512'

export const SHEETS_URL =
  'https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec'
export const SHEETS_TOKEN = '7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm'

export const STORAGE_KEYS = {
  session: `${EXAM_ID}:session:v1`,
  attempts: `${EXAM_ID}:attempts:v1`,
  muted: `${EXAM_ID}:muted:v1`,
} as const

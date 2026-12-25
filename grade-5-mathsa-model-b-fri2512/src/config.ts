/** إعدادات الاختبار المستقل وعزل التخزين والإرسال. */
export const EXAM_ID = "grade-5-mathsa-model-b-fri2512";
export const EXAM_TITLE = "Grade 5 MathSa-Model-B-FRI2512";

/** نفس عقد Google Apps Script المستعمل في grade5-math-unit1. */
export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

/** كلمة مرور بوابة المعلم كما في المصدر، دون تغييرها. */
export const TEACHER_PASSWORD = "somer173";

/** كل مفاتيح هذا الاختبار تحت معرّفه المستقل. */
export const STORAGE_KEYS = {
  draft: `${EXAM_ID}:draft:v1`,
  attempts: `${EXAM_ID}:attempts:v1`,
  mute: `${EXAM_ID}:mute:v1`,
} as const;

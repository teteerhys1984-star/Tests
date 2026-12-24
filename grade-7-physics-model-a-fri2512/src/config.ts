/**
 * إعدادات الاختبار المستقل والإرسال إلى Google Sheets.
 *
 * EXAM_ID هو المعرّف المستقل لهذا الاختبار: تُبنى منه مفاتيح الحفظ المحلي
 * وبادئة الإرسالات المعلّقة، فلا يتداخل أي تخزين مع أي اختبار آخر.
 *
 * SHEETS_URL و SHEETS_TOKEN هما نفس عنوان تطبيق Google Apps Script ونفس الرمز
 * المستعملين في الاختبار المرجعي grade5-math-unit1 (العقد نفسه): بنية الحمولة،
 * Content-Type: text/plain;charset=utf-8، 3 محاولات بفاصل 2 ثم 5 ثوانٍ، مهلة
 * 30 ثانية لكل محاولة، وحفظ المعلّق بالمفتاح pending:<EXAM_ID>:<attemptId>
 * وإعادة إرساله عند فتح الاختبار.
 */
export const EXAM_ID = "grade-7-physics-model-a-fri2512";

export const EXAM_TITLE = "Grade 7 Physics-Model-A-FRI-2512";

export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

/** كلمة مرور بوابة المعلم الحالية في المصدر (تبقى كما هي دون تغيير) */
export const TEACHER_PASSWORD = "somer173";

/** مفاتيح التخزين المحلي المعزولة لهذا الاختبار */
export const STORAGE_KEYS = {
  draft: `${EXAM_ID}:draft:v1`,
  attempts: `${EXAM_ID}:attempts:v1`,
  finished: `${EXAM_ID}:finished:v1`,
  mute: `${EXAM_ID}:mute:v1`,
} as const;

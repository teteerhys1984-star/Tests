/**
 * إعدادات الاختبار المستقل والإرسال إلى Google Sheets.
 *
 * EXAM_ID هو المعرّف المستقل لهذا الاختبار: تُبنى منه بادئة الإرسالات المعلّقة
 * (pending:<EXAM_ID>:<attemptId>) فلا يتداخل أي تخزين مع أي اختبار آخر.
 *
 * SHEETS_URL و SHEETS_TOKEN هما نفس عنوان تطبيق Google Apps Script ونفس الرمز
 * المستعملين في بقية اختبارات المنصة (العقد نفسه): بنية الحمولة،
 * Content-Type: text/plain;charset=utf-8، 3 محاولات بفاصل 2 ثم 5 ثوانٍ، مهلة
 * 30 ثانية لكل محاولة، وحفظ المعلّق بالمفتاح pending:<EXAM_ID>:<attemptId>
 * وإعادة إرساله عند فتح الاختبار.
 */
export const EXAM_ID = "7th-physics-model-b-fri2512";

export const EXAM_TITLE = "Grade 7 Physics-Model-B-FRI2512";

export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

/** كلمة مرور بوابة المعلم (كما في بقية اختبارات المنصة) */
export const TEACHER_PASSWORD = "somer173";

/**
 * مفاتيح التخزين المحلي المعزولة لهذا الاختبار.
 * أُبقيت القيم القديمة نفسها (`physics7-*`) حفاظاً على تقدّم الطلاب المحفوظ
 * قبل إضافة الإرسال.
 */
export const STORAGE_KEYS = {
  draft: "physics7-work",
  attempts: "physics7-submissions",
  finished: "physics7-finished",
  mute: "physics7-muted",
} as const;

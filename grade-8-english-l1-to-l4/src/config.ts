/**
 * إعدادات الاختبار والإرسال.
 *
 * EXAM_ID هو المعرّف المستقل لهذا الاختبار: يُبنى منه مفاتيح الحفظ المحلي
 * وبادئة الإرسالات المعلّقة، فلا تتداخل أي بيانات مع أي اختبار آخر.
 *
 * SHEETS_URL و SHEETS_TOKEN هما نفس عنوان تطبيق Google Apps Script ونفس الرمز
 * المستعملين في الاختبار المرجعي grade5-math-unit1 حرفيًا — العقد نفسه:
 * بنية الحمولة، Content-Type: text/plain;charset=utf-8، 3 محاولات بفاصل
 * 2 ثم 5 ثوانٍ، مهلة 30 ثانية لكل محاولة، وحفظ المعلّق وإعادة إرساله.
 */
export const EXAM_ID = "grade-8-english-l1-to-l4";

/** العنوان المعتمد للفهرس (landing/exams.json). */
export const EXAM_TITLE = "Grade 8 English L1 to L4";

export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

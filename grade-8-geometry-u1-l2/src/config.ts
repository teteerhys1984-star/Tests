/**
 * إعدادات الاختبار والإرسال في منصة الاختبارات.
 *
 * EXAM_ID هو المعرّف المستقل لهذا الاختبار: يُبنى منه مفتاح الحفظ المحلي
 * وبادئة الإرسالات المعلّقة، فلا يتداخل أي بيانات مع أي اختبار آخر.
 *
 * SHEETS_URL و SHEETS_TOKEN هما نفس عنوان تطبيق Google Apps Script ونفس الرمز
 * المستعملين في الاختبار المرجعي grade5-math-unit1 حرفيًا — العقد نفسه:
 * بنية الحمولة، Content-Type: text/plain;charset=utf-8، 3 محاولات بفاصل
 * 2 ثم 5 ثوانٍ، مهلة 30 ثانية لكل محاولة، وحفظ الإرسال المعلّق وإعادة إرساله.
 */
export const EXAM_ID = 'grade-8-geometry-u1-l2';

/** العنوان المعتمد للفهرس (landing/exams.json) ولحقل examTitle في الحمولة. */
export const EXAM_INDEX_TITLE = 'Grade 8 Geometry U1 & L2';

export const SHEETS_URL =
  'https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec';
export const SHEETS_TOKEN = '7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm';

/** بادئة مفاتيح localStorage المستقلة بهذا الاختبار — لا تزاحم أي اختبار آخر. */
export const STORAGE_PREFIX = `${EXAM_ID}:`;
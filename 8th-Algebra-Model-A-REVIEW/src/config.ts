/**
 * إعدادات الاختبار واتصال المعلّم (تطبيق ويب Google Apps Script يكتب في Google Sheets).
 *
 *  · EXAM_ID يعزل كل مفاتيح التخزين المحلي لهذا الاختبار عن بقية اختبارات المنصة،
 *    وهو نفسه معرّف examId في الحمولة المرسلة.
 *  · EXAM_TITLE هو العنوان المعتمد كما ورد في الطلب (مع ملاحظة موثّقة في README:
 *    العنوان يجري على «Grade 7» بينما المحتوى والموضع في المنهج للصف الثامن).
 *  · SHEETS_URL و SHEETS_TOKEN نفس عقد الإرسال المستخدم في grade5-math-unit1.
 */
export const EXAM_ID = 'grade-8-algebra-model-a-review';
export const EXAM_TITLE = 'Grade 7 Algebra-Model-A-REVIEW';
export const SHEETS_URL = 'https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec';
export const SHEETS_TOKEN = '7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm';

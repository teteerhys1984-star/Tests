/**
 * إعدادات اختبار «الرياضيات — الصف الثامن — النموذج أ».
 *
 * EXAM_ID هو المعرّف المستقل لهذا الاختبار: تُبنى منه مفاتيح الحفظ المحلي
 * وبادئة الإرسالات المعلّقة، فلا يتداخل أي تخزين مع أي اختبار آخر — بما فيه
 * النموذج ب وكل اختبارات المنصة.
 *
 * SHEETS_URL / SHEETS_TOKEN هما عنوان تطبيق Google Apps Script والرمز المستعملان
 * في الاختبارات المرجعية للمنصة (grade5-math-unit1 وتبعه): بنية الحمولة نفسها،
 * Content-Type: text/plain;charset=utf-8، 3 محاولات بفاصل 2 ثم 5 ثوانٍ، مهلة
 * 30 ثانية لكل محاولة، وحفظ المعلّق وإعادة إرساله بالمعرّف نفسه.
 */
export const EXAM_ID = "grade-8-math-model-a-EXAM";

/** الاسم المعروض للاختبار في الفهرس والتقارير */
export const EXAM_TITLE = "Grade 8 Math Model A — Semester 1";

/** اسم المهندس وبيانات التواصل الظاهرة أعلى الواجهة وأسفلها */
export const CONTACT = {
  name: "المهندس سومر شاهين",
  phone: "0930215022",
  phoneHref: "tel:0930215022",
  whatsapp: "https://wa.me/963930215022",
} as const;

export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

/** كلمة مرور بوابة المعلم */
export const TEACHER_PASSWORD = "somer173";

/** مفاتيح التخزين المحلي المعزولة لهذا الاختبار */
export const STORAGE_KEYS = {
  state: `${EXAM_ID}:state:v1`,
  attempts: `${EXAM_ID}:attempts:v1`,
  mute: `${EXAM_ID}:mute:v1`,
} as const;

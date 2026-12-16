/**
 * إعدادات الاختبار المستقل والإرسال إلى Google Sheets.
 *
 * EXAM_ID معرّف مستقل تماماً لهذا الاختبار، وتُبنى منه مفاتيح الحفظ المحلي
 * وبادئة المحاولات المعلّقة، فلا يتداخل أي تخزين مع أي اختبار آخر في المستودع.
 *
 * SHEETS_URL و SHEETS_TOKEN هما نفس عنوان تطبيق Google Apps Script ونفس الرمز
 * المستعملين في الاختبار المرجعي grade5-math-unit1 حرفياً (العقد نفسه):
 * بنية الحمولة (token, attemptId, examId, examTitle, studentName, startAt,
 * submitAt, elapsedSec, summary, lessons, details, reportText)،
 * Content-Type: text/plain;charset=utf-8، ثلاث محاولات بفاصل 2 ثم 5 ثوانٍ،
 * مهلة 30 ثانية لكل محاولة، وحفظ المعلّق تحت pending:<EXAM_ID>:<attemptId>
 * وإعادة إرساله بالمعرّف نفسه.
 */
export const EXAM_ID = 'grade-8-physics-u1u2l1-model-b-fri1812';

/** عنوان الاختبار المعتمد في الفهرس وواجهة الاختبار والتقارير */
export const EXAM_TITLE = 'Grade 8 Physics-U1U2L1-Model-B-FRI1812';

/** وصف عربي مختصر يظهر عنواناً فرعياً داخل الاختبار */
export const EXAM_SUBTITLE_AR = 'اختبار الفيزياء – الصف الثامن – الوحدة الأولى والدرس الأول من الوحدة الثانية';

export const TEACHER_PASSWORD = 'somer173';

/** تاريخ الإضافة بصيغة DD-MM-YYYY — ثابت عبر إعادة البناء */
export const ADDED_AT = '16-12-2026';

/** جهة الإعداد والتواصل كما في المصدر الأصلي */
export const CONTACT_NAME = 'المهندس سومر شاهين';
export const CONTACT_PHONE = '0930215022';
export const CONTACT_WHATSAPP = 'https://wa.me/963930210522';

/** مفاتيح التخزين المحلي المعزولة بالكامل بوسم EXAM_ID */
export const STORAGE_KEYS = {
  state: `progress:${EXAM_ID}:v1`,
  attempts: `attempts:${EXAM_ID}:v1`,
  mute: `mute:${EXAM_ID}:v1`,
  teacherPw: `teacherpw:${EXAM_ID}:v1`,
  teacherSession: `teacher:${EXAM_ID}:v1`,
} as const;

/** بادئة المحاولات المعلّقة: pending:<EXAM_ID>:<attemptId> */
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
export const RECEIPT_PREFIX = `sent:${EXAM_ID}:`;

/** نفس خادم Apps Script والرمز المستعملان في الاختبار المرجعي (grade5-math-unit1) */
export const SHEETS_URL =
  'https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec';
export const SHEETS_TOKEN = '7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm';

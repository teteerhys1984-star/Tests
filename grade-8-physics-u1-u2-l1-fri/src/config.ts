export const EXAM_ID = 'grade-8-physics-u1-u2-l1-fri'
export const EXAM_TITLE = 'Grade 8 Physics U1&U2-L1-FRI'
/** عنوان الاختبار كما يظهر للطالب (مطابق لعنوان المصدر) */
export const EXAM_TITLE_AR = 'اختبار الفيزياء التفاعلي — الصف الثامن'
export const TEACHER_PASSWORD = 'somer173'
/** تاريخ الإضافة بصيغة DD-MM-YYYY — ثابت عبر إعادة البناء */
export const ADDED_AT = '09-12-2026'

/** جهة الإعداد والتواصل كما في المصدر الأصلي */
export const CONTACT_NAME = 'المهندس سومر شاهين'
export const CONTACT_PHONE = '0930215022'
export const CONTACT_WHATSAPP = 'https://wa.me/963930210522'

/** مفاتيح تخزين محلي معزولة بالكامل بوسم EXAM_ID لمنع أي تداخل مع اختبارات أخرى */
export const CURRENT_ATTEMPT_KEY = `progress:${EXAM_ID}:v1`
export const HISTORY_KEY = `attempts:${EXAM_ID}:v1`
export const MUTE_KEY = `mute:${EXAM_ID}:v1`
export const TEACHER_SESSION_KEY = `teacher:${EXAM_ID}:v1`
export const PENDING_PREFIX = `pending:${EXAM_ID}:`
export const RECEIPT_PREFIX = `sent:${EXAM_ID}:`

/** نفس خادم Apps Script والرمز المستعملان في الاختبار المرجعي (grade5-math-unit1) */
export const SHEETS_URL =
  'https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec'
export const SHEETS_TOKEN = '7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm'

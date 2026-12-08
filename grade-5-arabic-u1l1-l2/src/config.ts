/**
 * هوية الاختبار وبيانات الإرسال إلى Google Sheets.
 *
 * EXAM_ID فريد ويطابق اسم مجلد النشر؛ منه تُبنى كل مفاتيح localStorage
 * ومفاتيح المحاولات المعلّقة `pending:<EXAM_ID>:<attemptId>`، فلا يتشارك هذا
 * الاختبار أي بيانات مع أي اختبار آخر على المنصة.
 *
 * SHEETS_URL و SHEETS_TOKEN هما نفس العقد المعتمد في `grade5-math-unit1/src/config.ts`
 * (وهو نفسه المستخدم في بقية الاختبارات المنشورة) دون أي تغيير في الأسماء.
 *
 * التصميم والمحتوى من المصدر `5th-Arabic-new-U1-L1L2` (يُستثنى من البناء والنشر).
 */
export const EXAM_ID = "grade-5-arabic-u1l1-l2";

/** عنوان الاختبار الظاهر في المنصة وفي تقرير النتيجة. */
export const EXAM_TITLE = "Grade 5 Arabic U1L1&L2";

export const EXAM_GRADE = 5;
export const EXAM_SEMESTER = 1;
export const EXAM_SUBJECT = "arabic";

/** الوحدة والدروس المغطاة — كما في بيانات المصدر حرفيًّا. */
export const EXAM_UNIT = "الوحدة الأولى: الطموح والأسماء";
export const EXAM_LESSON_1 = "الدرس الأول: السمكة الذهبية";
export const EXAM_LESSON_2 = "الدرس الثاني: بالرأي والرأي الآخر";

/** مجلد المصدر داخل المستودع (يُستثنى من البناء والنشر). */
export const SOURCE_FOLDER = "5th-Arabic-new-U1-L1L2";
export const SOURCE_QUESTIONS_FILE = `${SOURCE_FOLDER}/src/data/questions.ts`;

/**
 * تاريخ الإضافة الثابت (DD-MM-YYYY): يُسجَّل في landing/exams.json ويُقرأ أيضًا من
 * وسم <meta name="exam-added-at"> في صفحة النشر، فلا يتغيّر مع إعادة البناء.
 */
export const EXAM_ADDED_AT = "08-12-2026";

export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

/** كلمة مرور بوابة المعلم (حاجز واجهة تعليمي في المتصفح فقط). */
export const TEACHER_PASSWORD = "somer173";

/* ---------- مفاتيح التخزين المعزولة بهذا الاختبار فقط ---------- */
export const STORAGE_KEYS = {
  /** المحاولة الجارية (تُحفظ مع كل إجابة). */
  current: `exam:${EXAM_ID}:v1`,
  /** أرشيف المحاولات المسلّمة على هذا الجهاز (واجهة المعلم). */
  archive: `exam:${EXAM_ID}:attempts:v1`,
  /** تفضيلات الواجهة (كتم الصوت). */
  settings: `exam:${EXAM_ID}:settings:v1`,
  /** آخر حمولة أُرسلت (لإعادة الإرسال بمعرّف المحاولة نفسه). */
  lastPayload: `exam:${EXAM_ID}:last-payload:v1`,
  /** جلسة جولة المعلم المصادق عليها (sessionStorage). */
  teacherSession: `exam:${EXAM_ID}:teacher:v1`,
} as const;

/** بادئة مفاتيح المحاولات المعلّقة (الإرسال الفاشل) لهذا الاختبار. */
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;

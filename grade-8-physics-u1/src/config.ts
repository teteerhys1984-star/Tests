export const EXAM_ID = 'grade-8-physics-u1'
export const EXAM_TITLE = 'Grade 8 Phys U1'
export const TEACHER_PASSWORD = 'somer173'
export const ADDED_AT = '04-12-2026'
export const EXAM_DURATION_SEC = 45 * 60

/** مفاتيح تخزين محلي معزولة بالكامل بوسم EXAM_ID لمنع أي تداخل مع اختبارات أخرى */
export const CURRENT_ATTEMPT_KEY = `progress:${EXAM_ID}:v1`
export const HISTORY_KEY = `attempts:${EXAM_ID}:v1`
export const MUTE_KEY = `mute:${EXAM_ID}:v1`
export const TEACHER_SESSION_KEY = `teacher:${EXAM_ID}:v1`
export const PENDING_PREFIX = `pending:${EXAM_ID}:`
export const RECEIPT_PREFIX = `sent:${EXAM_ID}:`

export const SHEETS_URL =
  'https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec'
export const SHEETS_TOKEN = '7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm'

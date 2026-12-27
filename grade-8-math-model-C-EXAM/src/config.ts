// إعدادات الاختبار المستقل للنموذج ج: عزل التخزين والإرسالات عن النماذج الأخرى.
export const EXAM_ID = "grade-8-math-model-C-EXAM";
export const EXAM_TITLE = "Grade 8 Math Model C — Semester 1";

export const CONTACT = {
  name: "المهندس سومر شاهين",
  phone: "0930215022",
  phoneHref: "tel:0930215022",
  whatsapp: "https://wa.me/963930215022",
} as const;

export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";
export const TEACHER_PASSWORD = "somer173";

export const STORAGE_KEYS = {
  state: `${EXAM_ID}:state:v1`,
  attempts: `${EXAM_ID}:attempts:v1`,
  mute: `${EXAM_ID}:mute:v1`,
} as const;

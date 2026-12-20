/** Stable catalog metadata and platform identity for Model B. */
export const EXAM_ID = "grade-3-english-l1l9-grammar-model-b-fri1812";
export const EXAM_TITLE = "Grade 3 English-L1L9&Grammar-Model-B-FRI1812";
export const ADDED_AT = "20-12-2026";
export const SHEETS_URL = "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";
export const STORAGE_KEYS = {
  session: `${EXAM_ID}:session`,
  attempts: `${EXAM_ID}:attempts`,
  sound: `${EXAM_ID}:sound`,
  teacherAccess: `${EXAM_ID}:teacher-access`,
  pending: `pending:${EXAM_ID}:`,
  lastSubmission: `last:${EXAM_ID}`,
} as const;

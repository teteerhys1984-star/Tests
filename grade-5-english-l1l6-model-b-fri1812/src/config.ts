export const EXAM_ID = "grade-5-english-l1l6-model-b-fri1812";
export const EXAM_TITLE = "Grade 5 English-L1L6-Model-B-FRI1812";
export const TOTAL_MARKS = 45;

/**
 * Google Sheets submission contract (same approved endpoint as the platform
 * reference exam `grade5-math-unit1`). Payload is POSTed as
 * `text/plain;charset=utf-8` with a 30-second timeout and 3 attempts
 * separated by 2s then 5s.
 */
export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

/** Failed submissions are stored under `pending:<EXAM_ID>:<attemptId>`. */
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;

/** All student-facing storage keys are isolated per EXAM_ID. */
export const STORAGE_KEYS = {
  session: `session:${EXAM_ID}`,
  attempts: `attempts:${EXAM_ID}`,
  muted: `muted:${EXAM_ID}`,
  lastSubmission: `last:${EXAM_ID}`,
} as const;

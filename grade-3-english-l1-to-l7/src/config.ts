/**
 * Exam identity & Google Sheets delivery configuration.
 *
 * EXAM_ID uniquely namespaces localStorage/sessionStorage keys and pending
 * submission queues (`pending:<EXAM_ID>:<attemptId>`) so this exam never
 * collides with any other exam on the platform.
 *
 * SHEETS_URL and SHEETS_TOKEN match `grade5-math-unit1/src/config.ts` verbatim.
 */
export const EXAM_ID = "grade-3-english-l1-to-l7";
export const EXAM_TITLE = "Grade 3 English L1-7";
export const EXAM_GRADE = 3;
export const EXAM_SEMESTER = 1;
export const EXAM_SUBJECT = "english";
export const EXAM_ADDED_AT = "04-12-2026";

export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

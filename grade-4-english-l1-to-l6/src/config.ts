/**
 * Exam identity & Google Sheets delivery configuration.
 *
 * EXAM_ID uniquely namespaces localStorage keys (`<EXAM_ID>:state|attempts|sound`)
 * and the pending submission queue (`pending:<EXAM_ID>:<attemptId>`) so this exam
 * never collides with any other exam on the platform. The same EXAM_ID is
 * embedded verbatim in public/exam.html (the standalone exam document).
 *
 * SHEETS_URL and SHEETS_TOKEN match `grade5-math-unit1/src/config.ts` verbatim.
 */
export const EXAM_ID = "grade-4-english-l1-to-l6";
export const EXAM_TITLE = "Grade 4 English L1-6";
export const EXAM_GRADE = 4;
export const EXAM_SEMESTER = 1;
export const EXAM_SUBJECT = "english";
export const EXAM_ADDED_AT = "04-12-2026";

export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

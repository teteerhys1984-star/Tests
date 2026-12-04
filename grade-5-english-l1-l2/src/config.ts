/**
 * Exam configuration and Google Sheets integration contract.
 *
 * EXAM_ID uniquely scopes all localStorage and sessionStorage keys and pending
 * Google Sheets submissions (`pending:grade-5-english-l1-l2:<attemptId>`).
 *
 * SHEETS_URL and SHEETS_TOKEN match the repository reference contract
 * (`grade5-math-unit1`) verbatim.
 */
export const EXAM_ID = "grade-5-english-l1-l2";
export const EXAM_TITLE = "Grade 5 English L1 & L2";
export const TEACHER_PASSWORD = "somer173";

export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

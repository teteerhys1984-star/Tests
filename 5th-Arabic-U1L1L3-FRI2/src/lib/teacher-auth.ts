import crypto from "crypto";
import { cookies } from "next/headers";

export const TEACHER_COOKIE_NAME = "arabic_g5_teacher_session";

function getTeacherPassword(): string {
  return process.env.TEACHER_PASSWORD || "somer173";
}

function getSigningSecret(): string {
  return (
    process.env.TEACHER_SESSION_SECRET ||
    `arabic-g5-unit1-local-${getTeacherPassword()}`
  );
}

function signPayload(payload: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
}

export function verifyTeacherPassword(candidate: string): boolean {
  const expected = Buffer.from(getTeacherPassword(), "utf8");
  const actual = Buffer.from(candidate, "utf8");
  if (expected.length !== actual.length) {
    return false;
  }
  return crypto.timingSafeEqual(expected, actual);
}

export function createTeacherSessionToken(): string {
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `teacher:${nonce}`;
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

export function verifyTeacherSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const dotIdx = token.lastIndexOf(".");
  if (dotIdx <= 0) return false;
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payload.startsWith("teacher:")) return false;
  const expected = Buffer.from(signPayload(payload), "utf8");
  const actual = Buffer.from(sig, "utf8");
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export async function isTeacherAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(TEACHER_COOKIE_NAME)?.value;
  return verifyTeacherSessionToken(token);
}

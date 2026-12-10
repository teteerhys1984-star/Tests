import { createHmac } from "node:crypto";
import { cookies } from "next/headers";

export const TEACHER_COOKIE = "grade8_teacher_access";

function teacherPassword(): string {
  return process.env.TEACHER_PASSWORD || "somer173";
}

function expectedToken(): string {
  return createHmac("sha256", teacherPassword()).update("grade-eight-version-b-teacher").digest("hex");
}

export function passwordMatches(candidate: string): boolean {
  return candidate === teacherPassword();
}

export async function isTeacherAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return store.get(TEACHER_COOKIE)?.value === expectedToken();
}

export function teacherToken(): string {
  return expectedToken();
}

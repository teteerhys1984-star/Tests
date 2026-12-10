import { randomUUID } from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { attempts } from "@/db/schema";
import { allExamParts } from "@/exam";
import { gradeSubmission } from "@/exam/grading";
import type { ExamAnswers, StoredAttempt } from "@/exam/types";

export function validateStudentName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 80) return null;
  if (!/[\p{L}]/u.test(name)) return null;
  return name;
}

export async function saveAttempt(studentNameInput: unknown, input: unknown): Promise<StoredAttempt | null> {
  const studentName = validateStudentName(studentNameInput);
  if (!studentName || typeof input !== "object" || input === null || Array.isArray(input)) return null;

  const source = input as Record<string, unknown>;
  const answers: ExamAnswers = {};
  for (const { part } of allExamParts) {
    const value = source[part.id];
    if (typeof value === "string" && value.length <= 4000) answers[part.id] = value;
  }

  const result = gradeSubmission(answers);
  const record: StoredAttempt = {
    id: randomUUID(),
    studentName,
    answers,
    result,
    score: result.score,
  };
  await db.insert(attempts).values(record);
  return record;
}

export async function getAttempt(id: string): Promise<StoredAttempt | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rows = await db.select().from(attempts).where(eq(attempts.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function listAttempts(): Promise<StoredAttempt[]> {
  return db.select().from(attempts).orderBy(asc(attempts.studentName), asc(attempts.id));
}

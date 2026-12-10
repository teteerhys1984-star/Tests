import crypto from "crypto";
import { db, ensureExamTable } from "@/db";
import { examAttempts } from "@/db/schema";
import { gradeExam } from "@/lib/grader";
import type { BranchAnswerValue, StudentAnswers } from "@/lib/types";
import { NextResponse } from "next/server";
import { z } from "zod";

export const dynamic = "force-dynamic";

const branchValueSchema: z.ZodType<BranchAnswerValue> = z.union([
  z.string().max(1000),
  z.array(z.string().max(120)).max(20),
  z.record(z.string().max(80), z.string().max(1000)),
  z.record(
    z.string().max(80),
    z.record(z.string().max(80), z.string().max(1000))
  ),
]);

const submitSchema = z.object({
  studentName: z
    .string()
    .trim()
    .min(2, "يرجى إدخال اسم الطالب (حرفين على الأقل).")
    .max(120, "اسم الطالب طويل جداً."),
  answers: z.record(z.string().max(40), branchValueSchema).default({}),
});

function generateAttemptCode(): string {
  const digits = crypto.randomInt(100000, 999999);
  const tail = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `AR5-${digits}-${tail}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = submitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "بيانات التسليم غير صالحة.",
        },
        { status: 400 }
      );
    }

    const { studentName, answers } = parsed.data;
    const attemptCode = generateAttemptCode();
    const cleanAnswers: StudentAnswers = answers;
    const result = gradeExam(attemptCode, studentName, cleanAnswers);

    await ensureExamTable();
    await db.insert(examAttempts).values({
      attemptCode: result.attemptCode,
      studentName: result.studentName,
      totalScore: result.totalScore,
      maxScore: result.maxScore,
      readingScore: result.readingScore,
      grammarScore: result.grammarScore,
      dictationScore: result.dictationScore,
      correctCount: result.correctCount,
      partialCount: result.partialCount,
      wrongCount: result.wrongCount,
      unansweredCount: result.unansweredCount,
      answersJson: cleanAnswers,
      gradedJson: result,
    });

    return NextResponse.json(
      {
        attemptCode: result.attemptCode,
        result,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/attempts error:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء حفظ نتيجة الاختبار. يرجى المحاولة مرة أخرى." },
      { status: 500 }
    );
  }
}

import { db, ensureExamTable } from "@/db";
import { examAttempts } from "@/db/schema";
import { roundScore } from "@/lib/arabic-normalize";
import { EXAM_META, getFullQuestions } from "@/lib/exam-data";
import { isTeacherAuthenticated } from "@/lib/teacher-auth";
import type { AttemptSummary } from "@/lib/types";
import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const authed = await isTeacherAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "غير مصرح بالدخول. يرجى إدخال كلمة مرور المعلم." },
      { status: 401 }
    );
  }

  try {
    await ensureExamTable();
    const rows = await db
      .select({
        id: examAttempts.id,
        attemptCode: examAttempts.attemptCode,
        studentName: examAttempts.studentName,
        totalScore: examAttempts.totalScore,
        maxScore: examAttempts.maxScore,
        readingScore: examAttempts.readingScore,
        grammarScore: examAttempts.grammarScore,
        dictationScore: examAttempts.dictationScore,
        correctCount: examAttempts.correctCount,
        partialCount: examAttempts.partialCount,
        wrongCount: examAttempts.wrongCount,
        unansweredCount: examAttempts.unansweredCount,
      })
      .from(examAttempts)
      .orderBy(desc(examAttempts.id));

    const attempts: AttemptSummary[] = rows.map((r) => ({
      ...r,
      percentage:
        r.maxScore > 0 ? roundScore((r.totalScore / r.maxScore) * 100) : 0,
    }));

    return NextResponse.json({
      meta: EXAM_META,
      questions: getFullQuestions(),
      attempts,
    });
  } catch (error) {
    console.error("GET /api/teacher/data error:", error);
    return NextResponse.json(
      { error: "تعذر تحميل بيانات منطقة المعلم." },
      { status: 500 }
    );
  }
}

import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { examAttempts } from "@/db/schema";
import { isTeacherRequest } from "@/lib/exam/teacher";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isTeacherRequest(request)) {
    return NextResponse.json({ message: "Incorrect password. Please try again." }, { status: 401 });
  }
  try {
    const attempts = await db
      .select({
        id: examAttempts.id,
        studentName: examAttempts.studentName,
        answers: examAttempts.answers,
        result: examAttempts.result,
        score: examAttempts.score,
        maxScore: examAttempts.maxScore,
        percentage: examAttempts.percentage,
      })
      .from(examAttempts)
      .orderBy(desc(examAttempts.id));
    return NextResponse.json({ attempts }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json(
      { message: "Student attempts could not be loaded. Please try again." },
      { status: 500 },
    );
  }
}

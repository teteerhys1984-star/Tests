import { NextResponse } from "next/server";
import { db } from "@/db";
import { examAttempts } from "@/db/schema";
import { gradeExam } from "@/lib/exam/grading";
import type { AnswerMap } from "@/lib/exam/types";

export const dynamic = "force-dynamic";

function validStudentName(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length >= 2 &&
    value.trim().length <= 80 &&
    /\p{L}/u.test(value)
  );
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ message: "The submitted answers could not be read." }, { status: 400 });
    }
    const { studentName, answers } = body as { studentName?: unknown; answers?: unknown };
    if (!validStudentName(studentName)) {
      return NextResponse.json({ message: "Please enter a valid student name." }, { status: 400 });
    }
    if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
      return NextResponse.json({ message: "Please submit a valid set of answers." }, { status: 400 });
    }
    const result = gradeExam(studentName, answers as AnswerMap);
    const [saved] = await db
      .insert(examAttempts)
      .values({
        studentName: result.studentName,
        answers: answers as AnswerMap,
        result,
        score: result.score,
        maxScore: result.maxScore,
        percentage: result.percentage,
      })
      .returning({ id: examAttempts.id });
    return NextResponse.json({ attemptId: saved.id, result });
  } catch {
    return NextResponse.json(
      { message: "Your exam could not be saved. Please check your connection and submit again." },
      { status: 500 },
    );
  }
}

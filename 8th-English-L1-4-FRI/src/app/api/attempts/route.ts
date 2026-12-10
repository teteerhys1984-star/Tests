import { NextResponse } from "next/server";
import { saveAttempt } from "@/server/attempts";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { studentName?: unknown; answers?: unknown };
    const attempt = await saveAttempt(body.studentName, body.answers);
    if (!attempt) {
      return NextResponse.json({ message: "Enter a valid student name and answer data." }, { status: 400 });
    }
    return NextResponse.json({ attemptId: attempt.id });
  } catch {
    return NextResponse.json({ message: "The exam could not be submitted. Please try again." }, { status: 500 });
  }
}

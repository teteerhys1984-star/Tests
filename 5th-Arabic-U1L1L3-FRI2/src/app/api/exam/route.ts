import { EXAM_META, getPublicQuestions } from "@/lib/exam-data";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    meta: EXAM_META,
    questions: getPublicQuestions(),
  });
}

import { NextResponse } from "next/server";
import { getPublicExam } from "@/lib/exam/public";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { questions: getPublicExam() },
    { headers: { "Cache-Control": "no-store" } },
  );
}

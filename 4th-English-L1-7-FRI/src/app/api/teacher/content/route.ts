import { NextResponse } from "next/server";
import { isTeacherRequest, teacherContent } from "@/lib/exam/teacher";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isTeacherRequest(request)) {
    return NextResponse.json({ message: "Incorrect password. Please try again." }, { status: 401 });
  }
  return NextResponse.json(teacherContent(), { headers: { "Cache-Control": "no-store" } });
}

import {
  createTeacherSessionToken,
  TEACHER_COOKIE_NAME,
  verifyTeacherPassword,
} from "@/lib/teacher-auth";
import { NextResponse } from "next/server";
import { z } from "zod";

export const dynamic = "force-dynamic";

const loginSchema = z.object({
  password: z.string().min(1, "يرجى إدخال كلمة المرور.").max(128),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "يرجى إدخال كلمة المرور." },
        { status: 400 }
      );
    }

    if (!verifyTeacherPassword(parsed.data.password)) {
      return NextResponse.json(
        { error: "كلمة المرور غير صحيحة." },
        { status: 401 }
      );
    }

    const token = createTeacherSessionToken();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(TEACHER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production" && request.url.startsWith("https://"),
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch (error) {
    console.error("POST /api/teacher/login error:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء تسجيل الدخول." },
      { status: 500 }
    );
  }
}

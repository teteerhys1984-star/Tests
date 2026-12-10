import { NextResponse } from "next/server";
import { passwordMatches, TEACHER_COOKIE, teacherToken } from "@/server/teacher-auth";

export async function POST(request: Request) {
  const form = await request.formData();
  const password = String(form.get("password") ?? "");
  const requestURL = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? requestURL.host;
  const protocol = request.headers.get("x-forwarded-proto") ?? requestURL.protocol.replace(":", "");
  const destination = new URL("/teacher", `${protocol}://${host}`);
  if (!passwordMatches(password)) {
    destination.searchParams.set("error", "1");
    return NextResponse.redirect(destination, 303);
  }
  const response = NextResponse.redirect(destination, 303);
  response.cookies.set(TEACHER_COOKIE, teacherToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: protocol === "https",
    path: "/",
  });
  return response;
}

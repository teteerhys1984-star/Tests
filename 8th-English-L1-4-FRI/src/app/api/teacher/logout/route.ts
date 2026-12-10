import { NextResponse } from "next/server";
import { TEACHER_COOKIE } from "@/server/teacher-auth";

export async function POST(request: Request) {
  const requestURL = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? requestURL.host;
  const protocol = request.headers.get("x-forwarded-proto") ?? requestURL.protocol.replace(":", "");
  const response = NextResponse.redirect(new URL("/teacher", `${protocol}://${host}`), 303);
  response.cookies.set(TEACHER_COOKIE, "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}

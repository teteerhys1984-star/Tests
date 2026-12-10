import { db, ensureExamTable } from "@/db";
import { examAttempts } from "@/db/schema";
import { isTeacherAuthenticated } from "@/lib/teacher-auth";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const authed = await isTeacherAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  const { code } = await context.params;
  const cleanCode = decodeURIComponent(code || "").trim();
  await ensureExamTable();
  const rows = await db
    .select({ gradedJson: examAttempts.gradedJson })
    .from(examAttempts)
    .where(eq(examAttempts.attemptCode, cleanCode))
    .limit(1);

  if (rows.length === 0) {
    return NextResponse.json({ error: "المحاولة غير موجودة." }, { status: 404 });
  }

  return NextResponse.json({ result: rows[0].gradedJson });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const authed = await isTeacherAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  const { code } = await context.params;
  const cleanCode = decodeURIComponent(code || "").trim();
  await ensureExamTable();
  const deleted = await db
    .delete(examAttempts)
    .where(eq(examAttempts.attemptCode, cleanCode))
    .returning({ attemptCode: examAttempts.attemptCode });

  if (deleted.length === 0) {
    return NextResponse.json({ error: "المحاولة غير موجودة." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, deleted: deleted[0].attemptCode });
}

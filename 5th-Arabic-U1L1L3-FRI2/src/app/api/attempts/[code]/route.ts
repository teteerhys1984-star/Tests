import { db, ensureExamTable } from "@/db";
import { examAttempts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const cleanCode = decodeURIComponent(code || "").trim();
    if (!cleanCode || cleanCode.length > 32) {
      return NextResponse.json(
        { error: "رمز المحاولة غير صالح." },
        { status: 400 }
      );
    }

    await ensureExamTable();
    const rows = await db
      .select({ gradedJson: examAttempts.gradedJson })
      .from(examAttempts)
      .where(eq(examAttempts.attemptCode, cleanCode))
      .limit(1);

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "لم يتم العثور على نتيجة لهذا الرمز." },
        { status: 404 }
      );
    }

    return NextResponse.json({ result: rows[0].gradedJson });
  } catch (error) {
    console.error("GET /api/attempts/[code] error:", error);
    return NextResponse.json(
      { error: "تعذر تحميل النتيجة." },
      { status: 500 }
    );
  }
}

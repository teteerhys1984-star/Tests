import { desc } from "drizzle-orm";
import { db } from "@/db";
import { attempts } from "@/db/schema";
import { TEACHER_PASSWORD } from "@/lib/exam/teacher-config";
import type { ExamResult } from "@/lib/exam/types";

export const dynamic = "force-dynamic";

function isResult(x: unknown): x is ExamResult {
  if (!x || typeof x !== "object") return false;
  const r = x as Partial<ExamResult>;
  return (
    typeof r.name === "string" &&
    typeof r.earned === "number" &&
    typeof r.max === "number" &&
    Array.isArray(r.fields) &&
    r.fields.length < 300
  );
}

// حفظ محاولة طالب (يستعملها التسليم؛ لا تتوقف النتيجة المحلية على نجاحها).
export async function POST(req: Request) {
  try {
    const text = await req.text();
    if (text.length > 200_000) return Response.json({ ok: false }, { status: 413 });
    const body = JSON.parse(text) as { result?: unknown };
    if (!isResult(body.result)) return Response.json({ ok: false }, { status: 400 });
    const r = body.result;
    const name = r.name.trim().slice(0, 80);
    if (!name) return Response.json({ ok: false }, { status: 400 });
    // نخزن المفاتيح المعتمدة فقط (لا بيانات زمنية ولا حقول أخرى).
    const clean: ExamResult = {
      version: 1,
      name,
      earned: r.earned,
      max: r.max,
      percent: r.percent,
      counts: r.counts,
      sections: r.sections,
      fields: r.fields.map((f) => ({
        id: String(f.id),
        marks: Number(f.marks),
        earned: Number(f.earned),
        status: f.status,
        student: String(f.student ?? "").slice(0, 2000),
        model: String(f.model ?? "").slice(0, 2000),
      })),
    };
    const [row] = await db
      .insert(attempts)
      .values({ studentName: name, score: clean.earned, maxScore: clean.max, payload: clean })
      .returning({ id: attempts.id });
    return Response.json({ ok: true, id: row?.id });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
}

// قائمة المحاولات لمنطقة المعلم. كلمة المرور هنا حاجز بسيط وليست حماية قوية.
export async function GET(req: Request) {
  if (req.headers.get("x-teacher-key") !== TEACHER_PASSWORD) {
    return Response.json({ ok: false }, { status: 401 });
  }
  try {
    const rows = await db.select().from(attempts).orderBy(desc(attempts.id)).limit(500);
    return Response.json({
      ok: true,
      attempts: rows.map((r) => ({ id: r.id, result: r.payload as ExamResult })),
    });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
}

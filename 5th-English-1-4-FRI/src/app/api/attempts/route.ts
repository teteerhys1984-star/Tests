import { db } from "@/db";
import { attempts } from "@/db/schema";
import { asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

const TEACHER_PASSWORD = process.env.TEACHER_PASSWORD || "somer173";

function clean(value: unknown): Record<string, string | number[]> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const out: Record<string, string | number[]> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (k.length > 60) continue;
    if (typeof v === "string") out[k] = v.slice(0, 300);
    else if (Array.isArray(v) && v.length <= 30 && v.every((n) => Number.isInteger(n))) out[k] = v as number[];
  }
  return out;
}

/** Save a submitted attempt so the teacher can review it from any device. */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { id?: unknown; studentName?: unknown; answers?: unknown };
    const id = typeof body.id === "string" ? body.id.slice(0, 64) : "";
    const studentName = typeof body.studentName === "string" ? body.studentName.trim().slice(0, 80) : "";
    const answers = clean(body.answers);
    if (!id || !studentName || !answers) {
      return Response.json({ ok: false, error: "Invalid attempt data." }, { status: 400 });
    }
    await db
      .insert(attempts)
      .values({ attemptId: id, studentName, answers })
      .onConflictDoUpdate({ target: attempts.attemptId, set: { studentName, answers } });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "The attempt could not be saved." }, { status: 500 });
  }
}

/** List attempts. This is a basic password check, not strong authentication. */
export async function GET(request: Request) {
  if (request.headers.get("x-teacher-password") !== TEACHER_PASSWORD) {
    return Response.json({ ok: false, error: "Teacher password required." }, { status: 401 });
  }
  try {
    const rows = await db.select().from(attempts).orderBy(asc(attempts.seq));
    return Response.json({
      ok: true,
      attempts: rows.map((r) => ({ id: r.attemptId, studentName: r.studentName, answers: r.answers })),
    });
  } catch {
    return Response.json({ ok: false, error: "Attempts could not be loaded." }, { status: 500 });
  }
}

import { db } from "@/db";
import { attempts } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { totals } from "@/lib/grade";
import { hitsFor, publicKeys, publicSources } from "@/lib/publicKeys";
import { allParts } from "@/lib/exam";

export const dynamic = "force-dynamic";

type Row = { id: number; result: { name: string; answers: Record<string, string>; scores: Record<string, number>; total: number; geo: number; alg: number } };

export async function POST(req: Request) {
  let data: { password?: unknown; id?: unknown; scores?: unknown };
  try {
    data = await req.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  if (data.password !== (process.env.TEACHER_PASSWORD || "somer173")) return new Response(null, { status: 403 });
  if (typeof data.id === "number") {
    const [row] = await db.select().from(attempts).where(eq(attempts.id, data.id));
    if (!row) return new Response(null, { status: 400 });
    const sc = data.scores as Record<string, unknown> | undefined;
    if (!sc || typeof sc !== "object") return new Response(null, { status: 400 });
    const out: Record<string, number> = {};
    for (const { p } of allParts) {
      const v = sc[p.id];
      if (typeof v !== "number" || !Number.isInteger(v) || v < 0 || v > p.marks) return new Response(null, { status: 400 });
      out[p.id] = v;
    }
    const result = { ...(row.result as Row["result"]), scores: out, ...totals(out) };
    await db.update(attempts).set({ result }).where(eq(attempts.id, data.id));
  }
  const rows = (await db.select().from(attempts).orderBy(desc(attempts.id))) as Row[];
  return Response.json({
    keys: publicKeys(),
    sources: publicSources(),
    rows: rows.map((r) => ({ ...r, hits: hitsFor(r.result.answers) })),
  });
}

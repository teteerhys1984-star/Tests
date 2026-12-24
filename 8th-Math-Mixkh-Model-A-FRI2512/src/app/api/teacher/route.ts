import { db } from "@/db";
import { attempts } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { bank, keyBank } from "@/server/bank";
import type { Result } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const bad = () => new Response(null, { status: 400 });
  let data: { password?: unknown; id?: unknown; scores?: unknown };
  try {
    data = await req.json();
  } catch {
    return bad();
  }
  if (data.password !== (process.env.TEACHER_PASSWORD || "somer173"))
    return new Response(null, { status: 403 });
  if (data.id !== undefined) {
    const id = Number(data.id);
    const [row] = await db.select().from(attempts).where(eq(attempts.id, id));
    if (!row) return bad();
    const scores = data.scores;
    if (
      !Array.isArray(scores) ||
      scores.length !== bank.length ||
      bank.some(
        (q, i) =>
          !Array.isArray(scores[i]) ||
          scores[i].length !== q.br.length ||
          q.br.some(
            (b, j) =>
              !Number.isInteger(scores[i][j]) ||
              scores[i][j] < 0 ||
              scores[i][j] > b.w,
          ),
      )
    )
      return bad();
    const result = row.result as Result;
    result.scores = scores as number[][];
    result.total = result.scores.flat().reduce((a, b) => a + b, 0);
    await db.update(attempts).set({ result }).where(eq(attempts.id, id));
  }
  return Response.json({
    keys: keyBank(true),
    rows: await db.select().from(attempts).orderBy(desc(attempts.id)),
  });
}

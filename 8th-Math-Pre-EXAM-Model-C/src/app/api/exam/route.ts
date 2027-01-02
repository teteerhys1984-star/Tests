import { db } from "@/db";
import { attempts } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { grade, keys } from "./grading";
import { items, Result, totalOf } from "../../exam";

export async function POST(req: Request) {
  const bad = () => new Response(null, { status: 400 });
  const data = await req.json().catch(() => null);
  if (!data || typeof data !== "object") return bad();
  if (data.teacher) {
    if (data.password !== (process.env.TEACHER_PASSWORD || "somer173"))
      return new Response(null, { status: 403 });
    if (data.id !== undefined) {
      if (!Number.isInteger(data.id)) return bad();
      const [row] = await db.select().from(attempts).where(eq(attempts.id, data.id));
      if (!row) return bad();
      const result = row.result as Result;
      const scores = data.scores;
      if (
        !Array.isArray(scores) ||
        scores.length !== keys.length ||
        keys.some(
          (k, i) =>
            !Array.isArray(scores[i]) ||
            scores[i].length !== k.weights.length ||
            k.weights.some((m, j) => !Number.isInteger(scores[i][j]) || scores[i][j] < 0 || scores[i][j] > m),
        )
      )
        return bad();
      result.scores = scores;
      result.total = totalOf(scores, result.answers);
      await db.update(attempts).set({ result }).where(eq(attempts.id, data.id));
    }
    return Response.json({ keys, rows: await db.select().from(attempts).orderBy(desc(attempts.id)) });
  }
  const { name, answers } = data;
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 90 ||
    !Array.isArray(answers) ||
    answers.length !== items.length ||
    items.some(
      (q, i) =>
        !Array.isArray(answers[i]) ||
        answers[i].length !== q.fields.length ||
        answers[i].some((s: unknown) => typeof s !== "string" || s.length > 500),
    )
  )
    return bad();
  const scores = grade(answers);
  const result: Result = { name: name.trim(), answers, scores, total: totalOf(scores, answers) };
  await db.insert(attempts).values({ result });
  return Response.json({ keys, result });
}

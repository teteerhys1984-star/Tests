import { db } from "@/db";
import { attempts } from "@/db/schema";
import { bank, keyBank } from "@/server/bank";
import { gradeAll } from "@/server/grade";
import type { Result } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const bad = () => new Response(null, { status: 400 });
  let data: { name?: unknown; answers?: unknown };
  try {
    data = await req.json();
  } catch {
    return bad();
  }
  const { name, answers } = data;
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 90 ||
    !Array.isArray(answers) ||
    answers.length !== bank.length ||
    bank.some(
      (q, i) =>
        !Array.isArray(answers[i]) ||
        answers[i].length !== q.br.length ||
        answers[i].some(
          (s: unknown) => typeof s !== "string" || s.length > 3000,
        ),
    )
  )
    return bad();
  const a = answers as string[][];
  const scores = gradeAll(a);
  const result: Result = {
    name: name.trim(),
    answers: a,
    scores,
    total: scores.flat().reduce((x, y) => x + y, 0),
  };
  await db.insert(attempts).values({ result });
  return Response.json({ keys: keyBank(false), result });
}

import { db } from "@/db";
import { attempts } from "@/db/schema";
import { gradeAll, validAnswers } from "@/lib/grade";
import { publicKeys } from "@/lib/publicKeys";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let data: { name?: unknown; answers?: unknown };
  try {
    data = await req.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  const { name, answers } = data;
  if (typeof name !== "string" || !name.trim() || name.length > 90 || !validAnswers(answers)) return new Response(null, { status: 400 });
  const g = gradeAll(answers);
  const result = { name: name.trim(), answers, scores: g.scores, total: g.total, geo: g.geo, alg: g.alg };
  try {
    await db.insert(attempts).values({ result });
  } catch {
    // حفظ المحاولة غير ممكن؛ تُعرض النتيجة للطالب على أي حال
  }
  return Response.json({ result, keys: publicKeys() });
}

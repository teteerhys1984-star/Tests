import { publicBank } from "@/server/bank";

export const dynamic = "force-static";

export function GET() {
  return Response.json({ questions: publicBank() });
}

import { ResultsPageClient } from "@/components/ResultsPageClient";
import { db, ensureExamTable } from "@/db";
import { examAttempts } from "@/db/schema";
import type { GradedAttempt } from "@/lib/types";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function ResultsPage(props: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await props.params;
  const cleanCode = decodeURIComponent(code || "").trim();

  let initialResult: GradedAttempt | null = null;
  if (cleanCode && cleanCode.length <= 32) {
    try {
      await ensureExamTable();
      const rows = await db
        .select({ gradedJson: examAttempts.gradedJson })
        .from(examAttempts)
        .where(eq(examAttempts.attemptCode, cleanCode))
        .limit(1);
      if (rows.length > 0) {
        initialResult = rows[0].gradedJson;
      }
    } catch (err) {
      console.error("Failed to fetch attempt on server:", err);
    }
  }

  return <ResultsPageClient code={cleanCode} initialResult={initialResult} />;
}

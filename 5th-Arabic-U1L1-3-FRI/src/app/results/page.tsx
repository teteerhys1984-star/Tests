"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ContactBar } from "@/components/contact-bar";
import { DownloadIcon, PrintIcon } from "@/components/icons";
import { ResultView } from "@/components/result-view";
import { downloadReport } from "@/lib/exam/report";
import { loadResult } from "@/lib/exam/storage";
import type { ExamResult } from "@/lib/exam/types";

export default function ResultsPage() {
  const router = useRouter();
  const [result, setResult] = useState<ExamResult | null>(null);

  useEffect(() => {
    const r = loadResult();
    if (!r) {
      router.replace("/");
      return;
    }
    setResult(r);
  }, [router]);

  if (!result) {
    return <div className="grid min-h-screen place-items-center text-muted">جارٍ تحميل النتيجة…</div>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="no-print border-b border-line bg-paper/95">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <h1 className="m-0 text-xl font-bold text-green">نتيجة الاختبار</h1>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => downloadReport(result)}>
              <DownloadIcon />
              تنزيل التقرير (TXT)
            </button>
            <button className="btn btn-ghost" onClick={() => window.print()}>
              <PrintIcon />
              طباعة النتيجة
            </button>
            <Link href="/" className="btn btn-ghost">
              اختبار جديد
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <ResultView result={result} />
      </main>
      <ContactBar />
    </div>
  );
}

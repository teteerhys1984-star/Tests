"use client";

import { ContactFooter } from "@/components/ContactFooter";
import { BrandEmblemIcon } from "@/components/Icons";
import { ResultsView } from "@/components/ResultsView";
import { SoundToggle } from "@/components/SoundToggle";
import { STORAGE_KEYS } from "@/lib/progress";
import type { GradedAttempt } from "@/lib/types";
import Link from "next/link";
import { useEffect, useState } from "react";

interface ResultsPageClientProps {
  code: string;
  initialResult: GradedAttempt | null;
}

export function ResultsPageClient({
  code,
  initialResult,
}: ResultsPageClientProps) {
  const [result, setResult] = useState<GradedAttempt | null>(initialResult);
  const [checkedLocal, setCheckedLocal] = useState(Boolean(initialResult));

  useEffect(() => {
    if (initialResult) {
      try {
        window.localStorage.setItem(
          STORAGE_KEYS.lastResult,
          JSON.stringify(initialResult)
        );
      } catch {
        // ignore
      }
      return;
    }
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEYS.lastResult);
        if (raw) {
          const parsed = JSON.parse(raw) as GradedAttempt;
          if (parsed && parsed.attemptCode === code) {
            setResult(parsed);
          }
        }
      } catch {
        // ignore
      } finally {
        setCheckedLocal(true);
      }
    });
    return () => {
      active = false;
    };
  }, [code, initialResult]);

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F8F7F2]">
      <header className="no-print border-b border-[#E6E4D9] bg-[#F8F7F2]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <BrandEmblemIcon className="h-9 w-9 shrink-0" />
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-[#28352F]">
                اللغة العربية – النتائج
              </div>
              <div className="truncate text-[11px] text-[#778078] sm:text-xs">
                الصف الخامس الأساسي – الفصل الأول
              </div>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <SoundToggle />
            <Link
              href="/"
              className="shrink-0 whitespace-nowrap rounded-full border border-[#E6E4D9] bg-white px-3.5 py-1.5 text-xs font-medium text-[#28352F] transition-colors hover:border-[#315C50]"
            >
              صفحة البداية
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {!checkedLocal ? (
          <div className="card-calm p-8 text-center text-sm text-[#778078]">
            جارٍ تحميل النتيجة...
          </div>
        ) : result ? (
          <ResultsView result={result} />
        ) : (
          <div className="card-calm p-10 text-center">
            <h1 className="text-xl font-bold text-[#28352F]">
              لم يتم العثور على هذه النتيجة
            </h1>
            <p className="mt-2 text-sm text-[#778078]">
              قد يكون رمز المحاولة غير صحيح أو تم حذف المحاولة.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex items-center rounded-xl bg-[#315C50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#26493F]"
            >
              العودة إلى صفحة البداية
            </Link>
          </div>
        )}
      </main>

      <ContactFooter />
    </div>
  );
}

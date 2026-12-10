import { ContactFooter } from "@/components/ContactFooter";
import { BrandEmblemIcon } from "@/components/Icons";
import { ResultsView } from "@/components/ResultsView";
import { SoundToggle } from "@/components/SoundToggle";
import type { GradedAttempt } from "@/lib/types";
import type { SendStatus, SubmissionPayload } from "@/lib/submit";

interface ResultsPageClientProps {
  result: GradedAttempt | null;
  payload: SubmissionPayload | null;
  sendStatus: SendStatus;
  onResend: () => void;
}

export function ResultsPageClient({
  result,
  payload,
  sendStatus,
  onResend,
}: ResultsPageClientProps) {
  const showSendStrip = Boolean(payload) && sendStatus !== "idle";

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F8F7F2]">
      <header className="no-print border-b border-[#E6E4D9] bg-[#F8F7F2]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3.5 sm:px-6">
          <a href="#start" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <BrandEmblemIcon className="h-9 w-9 shrink-0" />
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-[#28352F]">
                اللغة العربية – النتائج
              </div>
              <div className="truncate text-[11px] text-[#778078] sm:text-xs">
                الصف الخامس الأساسي – الفصل الأول
              </div>
            </div>
          </a>

          <div className="flex shrink-0 items-center gap-2">
            <SoundToggle />
            <a
              href="#start"
              className="shrink-0 whitespace-nowrap rounded-full border border-[#E6E4D9] bg-white px-3.5 py-1.5 text-xs font-medium text-[#28352F] transition-colors hover:border-[#315C50]"
            >
              صفحة البداية
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {!result ? (
          <div className="card-calm p-10 text-center">
            <h1 className="text-xl font-bold text-[#28352F]">
              لم يتم العثور على هذه النتيجة
            </h1>
            <p className="mt-2 text-sm text-[#778078]">
              قد يكون رمز المحاولة غير صحيح أو تم حذف المحاولة.
            </p>
            <a
              href="#start"
              className="mt-5 inline-flex items-center rounded-xl bg-[#315C50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#26493F]"
            >
              العودة إلى صفحة البداية
            </a>
          </div>
        ) : (
          <>
            {showSendStrip && (
              <div
                role="status"
                className="no-print card-calm mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-2.5 text-sm">
                  <span
                    aria-hidden="true"
                    className={`inline-block h-2.5 w-2.5 rounded-full ${
                      sendStatus === "success"
                        ? "bg-[#315C50]"
                        : sendStatus === "failed"
                          ? "bg-[#B86B62]"
                          : "bg-[#C99A55]"
                    }`}
                  />
                  <span className="font-semibold text-[#28352F]">
                    {sendStatus === "success"
                      ? "تم إرسال النتيجة إلى سجل المعلم بنجاح."
                      : sendStatus === "failed"
                        ? "تعذر إرسال النتيجة تلقائياً؛ ستُعاد المحاولة عند فتح الاختبار."
                        : "جارٍ إرسال النتيجة إلى سجل المعلم..."}
                  </span>
                </div>
                {sendStatus === "failed" && payload && (
                  <button
                    type="button"
                    onClick={onResend}
                    className="shrink-0 rounded-xl border border-[#C99A55]/50 bg-[#F1E5CB] px-4 py-2 text-xs font-bold text-[#6E4F1D] transition-colors hover:bg-[#E7D7B4] cursor-pointer"
                  >
                    إعادة إرسال النتيجة
                  </button>
                )}
              </div>
            )}
            <ResultsView result={result} />
          </>
        )}
      </main>

      <ContactFooter />
    </div>
  );
}

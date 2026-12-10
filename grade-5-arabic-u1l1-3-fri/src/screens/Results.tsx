import { ContactBar } from "@/components/contact-bar";
import { DownloadIcon, LockIcon, PrintIcon } from "@/components/icons";
import { ResultView } from "@/components/result-view";
import { downloadReport } from "@/lib/exam/report";
import type { SendStatus, SubmissionPayload } from "@/lib/exam/submit";
import type { ExamResult } from "@/lib/exam/types";

export function ResultsScreen({
  result,
  payload,
  sendStatus,
  onResend,
  onNew,
  onTeacher,
}: {
  result: ExamResult;
  payload: SubmissionPayload | null;
  sendStatus: SendStatus;
  onResend: () => void;
  onNew: () => void;
  onTeacher: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="no-print border-b border-line bg-paper/95">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <h1 className="m-0 text-xl font-bold text-green">نتيجة الاختبار</h1>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => downloadReport(result, payload ?? {})}><DownloadIcon /> تنزيل التقرير (TXT)</button>
            <button className="btn btn-ghost" onClick={() => window.print()}><PrintIcon /> طباعة النتيجة</button>
            <button className="btn btn-ghost" onClick={onNew}>اختبار جديد</button>
            <button className="btn btn-ghost" onClick={onTeacher}><LockIcon /> منطقة المعلم</button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <section className="card mb-5 flex flex-wrap items-center justify-between gap-3 p-4 text-sm no-print">
          <div>
            <b>حالة إرسال النتيجة: </b>
            {sendStatus === "success" && "تم تأكيد الاستلام من الخادم."}
            {sendStatus === "sending" && "جارٍ إرسال النتيجة…"}
            {sendStatus === "failed" && "لم يصل تأكيد استلام؛ حُفظت المحاولة محلياً وأعيد إرسالها تلقائياً عند فتح الاختبار."}
            {sendStatus === "idle" && "لم يبدأ الإرسال بعد."}
          </div>
          {payload && sendStatus !== "success" && sendStatus !== "sending" && (
            <button className="btn btn-ghost" onClick={onResend}>إعادة إرسال النتيجة</button>
          )}
        </section>
        <ResultView result={result} />
      </main>
      <ContactBar />
    </div>
  );
}

import { useMemo } from "react";
import { gradeExam } from "../lib/grade";
import { QUESTIONS } from "../data/questions";
import { ar, buildReport, downloadText, reportFileName } from "../lib/render";
import type { Answers } from "../lib/types";
import { EXAM_TITLE } from "../lib/meta";
import type { SendStatus } from "../lib/submit";
import { Review } from "./Review";
import { ContactBar, DownloadIcon, PrintIcon, RefreshIcon, StarIcon } from "./ui";

interface Props {
  name: string;
  answers: Answers;
  onRestart: () => void;
  sendStatus: SendStatus;
  onResend: () => void;
}

/** حالة إرسال النتيجة إلى المعلّم — لا تدّعي وصولاً مؤكَّداً إلا بعد ردّ الخادم. */
const SEND_META: Record<SendStatus, { text: string; cls: string }> = {
  idle: { text: "الإرسال إلى المعلّم لم يبدأ بعد.", cls: "border-slate-200 bg-slate-50 text-slate-600" },
  sending: { text: "جارٍ إرسال النتيجة إلى معلمك…", cls: "border-violet-200 bg-violet-50 text-violet-700" },
  success: { text: "تم إرسال النتيجة إلى معلمك ✓", cls: "border-teal-200 bg-teal-50 text-teal-700" },
  failed: {
    text: "تعذّر إرسال النتيجة تلقائيًا. حمّل ملف التقرير وأرسله لمعلمك.",
    cls: "border-rose-200 bg-rose-50 text-rose-700",
  },
};

function SendBanner({ status, onResend }: { status: SendStatus; onResend: () => void }) {
  const m = SEND_META[status];
  return (
    <div
      role="status"
      aria-live="polite"
      data-send-status={status}
      className={`mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-2xl border-2 px-4 py-3 ${m.cls}`}
    >
      <p className="min-w-[12rem] flex-1 text-sm font-extrabold leading-6">{m.text}</p>
      <button
        type="button"
        onClick={onResend}
        disabled={status === "sending"}
        className="shrink-0 rounded-full border-2 border-current px-3.5 py-1.5 text-xs font-extrabold transition enabled:opacity-90 enabled:hover:opacity-100 disabled:opacity-50"
      >
        {status === "sending" ? "جارٍ الإرسال…" : "إعادة إرسال النتيجة"}
      </button>
    </div>
  );
}

function Ring({ percent }: { percent: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" className="h-36 w-36" role="img" aria-label={`النسبة ${percent}%`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#efe7ff" strokeWidth="11" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke="url(#rg)"
        strokeWidth="11"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - percent / 100)}
        transform="rotate(-90 60 60)"
      />
      <defs>
        <linearGradient id="rg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b6fd6" />
          <stop offset="1" stopColor="#f472b6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Results({ name, answers, onRestart, sendStatus, onResend }: Props) {
  const res = useMemo(() => gradeExam(QUESTIONS, answers), [answers]);
  const c = res.counts;

  const download = () => downloadText(reportFileName(name), buildReport(name, answers, res));

  const stat = (label: string, n: number, cls: string) => (
    <div className={`rounded-2xl px-3 py-3 text-center ${cls}`}>
      <div className="text-2xl font-black">{ar(n)}</div>
      <div className="text-xs font-extrabold">{label}</div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <main className="mx-auto w-full max-w-3xl flex-1 px-3 py-6 sm:px-4">
        <section className="rounded-[2rem] border border-violet-100 bg-white p-5 text-center shadow-[0_20px_50px_-26px_rgba(107,79,192,.45)] sm:p-8">
          <p className="text-sm font-bold leading-7 text-slate-500">{EXAM_TITLE}</p>
          <h1 className="mt-2 flex items-center justify-center gap-2 text-2xl font-black text-violet-900">
            <StarIcon className="text-amber-400" /> نتيجة الطالبة: {name}
          </h1>

          <div className="mt-4 flex flex-col items-center gap-2">
            <div className="relative">
              <Ring percent={res.percent} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-violet-900">{ar(res.total)}</span>
                <span className="text-sm font-bold text-slate-500">من ١٠٠</span>
              </div>
            </div>
            <div className="text-lg font-extrabold text-fuchsia-700">النسبة المئوية: {ar(res.percent)}٪</div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {stat("فروع صحيحة", c.correct, "bg-emerald-50 text-emerald-700")}
            {stat("علامة جزئية", c.partial, "bg-amber-50 text-amber-700")}
            {stat("فروع خاطئة", c.wrong, "bg-rose-50 text-rose-700")}
            {stat("غير مجابة", c.empty, "bg-slate-100 text-slate-600")}
          </div>
          <p className="mt-2 text-xs text-slate-400">عدد الفروع الكلي ٤٥ فرعاً.</p>

          <SendBanner status={sendStatus} onResend={onResend} />

          <div className="no-print mt-5 flex flex-wrap justify-center gap-2">
            <button onClick={download} className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-5 py-3 font-extrabold text-white shadow-md shadow-violet-200 transition hover:bg-violet-700">
              <DownloadIcon width={20} height={20} /> تنزيل التقرير (TXT)
            </button>
            <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-2xl border-2 border-violet-200 bg-white px-5 py-3 font-extrabold text-violet-800 transition hover:bg-violet-50">
              <PrintIcon width={20} height={20} /> طباعة
            </button>
            <button onClick={onRestart} className="inline-flex items-center gap-2 rounded-2xl border-2 border-pink-200 bg-pink-50 px-5 py-3 font-extrabold text-pink-700 transition hover:bg-pink-100">
              <RefreshIcon width={20} height={20} /> اختبار جديد
            </button>
          </div>
        </section>

        <h2 className="mb-3 mt-8 text-xl font-black text-violet-900">تفصيل العلامات والإجابات</h2>
        <Review answers={answers} res={res} />
      </main>
      <ContactBar />
    </div>
  );
}

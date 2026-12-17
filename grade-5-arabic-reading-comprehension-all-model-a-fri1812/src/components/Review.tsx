import { useState } from "react";
import { QUESTIONS } from "../data/questions";
import type { ExamResult } from "../lib/grade";
import type { Answers } from "../lib/types";
import { ar, marksLabel, partialNote, statusLabel } from "../lib/render";
import { BranchBody } from "./BranchBody";

const pill: Record<string, string> = {
  correct: "bg-emerald-100 text-emerald-800",
  partial: "bg-amber-100 text-amber-800",
  wrong: "bg-rose-100 text-rose-800",
  empty: "bg-slate-100 text-slate-600",
};

export function Review({ answers, res }: { answers: Answers; res: ExamResult }) {
  const [openAll, setOpenAll] = useState(false);
  return (
    <div className="space-y-5">
      <div className="no-print flex justify-end">
        <button
          onClick={() => setOpenAll((v) => !v)}
          className="rounded-full border border-violet-200 bg-white px-4 py-2 text-sm font-bold text-violet-800 transition hover:bg-violet-50"
        >
          {openAll ? "إخفاء الإجابات النموذجية للفروع الصحيحة" : "إظهار الإجابات النموذجية لكل الفروع"}
        </button>
      </div>
      {QUESTIONS.map((q) => {
        const qr = res.questions[q.id];
        return (
          <section key={q.id} className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-[0_6px_24px_-12px_rgba(107,79,192,.25)] break-inside-avoid-page">
            <header className="flex items-center justify-between gap-2 bg-gradient-to-l from-violet-100 to-pink-50 px-4 py-3">
              <h3 className="text-lg font-extrabold text-violet-900">السؤال {ar(q.id)}</h3>
              <span className="rounded-full bg-white px-3 py-1 text-sm font-extrabold text-violet-700">
                {ar(qr.earned)} من {ar(qr.total)}
              </span>
            </header>
            <div className="divide-y divide-violet-50">
              {q.branches.map((b) => {
                const r = res.branches[b.id];
                return (
                  <div key={b.id} className="px-4 py-4 sm:px-6">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-600 text-sm font-extrabold text-white">{b.label}</span>
                      <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${pill[r.status]}`}>{statusLabel(r.status)}</span>
                      <span className="mr-auto rounded-full bg-violet-50 px-3 py-1 text-xs font-extrabold text-violet-700">
                        {ar(r.earned)} من {ar(b.marks)}
                      </span>
                    </div>
                    <BranchBody
                      lines={b.lines}
                      blanks={b.blanks}
                      idPrefix={`rv-${b.id}`}
                      mode="review"
                      values={answers[String(b.id)]}
                      result={r}
                      branch={b}
                    />
                    <details key={`${b.id}-${openAll}`} open={openAll || r.status !== "correct"} className="mt-3 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-3">
                      <summary className="cursor-pointer text-sm font-extrabold text-emerald-800">الإجابة النموذجية والبدائل المقبولة</summary>
                      <div className="mt-2">
                        <BranchBody lines={b.lines} blanks={b.blanks} idPrefix={`md-${b.id}`} mode="model" />
                      </div>
                      {b.alt && (
                        <p className="mt-2 rounded-xl bg-white/70 p-2 text-sm leading-7 text-slate-700">
                          <b className="text-violet-800">المرادفات والصياغات المقبولة: </b>
                          {b.alt}
                        </p>
                      )}
                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        <b className="text-violet-800">العلامات الجزئية: </b>
                        {partialNote(b)} ({marksLabel(b.marks)})
                      </p>
                    </details>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

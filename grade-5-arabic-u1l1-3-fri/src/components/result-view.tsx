"use client";

import { SectionIcon } from "./icons";
import { PassageView } from "./question-card";
import { ORDERED_QUESTIONS, partMarks, questionMarks } from "@/lib/exam/data";
import { fmt } from "@/lib/exam/grade";
import { STATUS_LABEL, tagNote } from "@/lib/exam/report";
import { SECTION_LABEL, type ExamResult, type FieldStatus, type SectionId } from "@/lib/exam/types";

const STATUS_STYLE: Record<FieldStatus, string> = {
  correct: "bg-[#e3eee7] text-green",
  partial: "bg-goldlight text-[#8a6430]",
  wrong: "bg-[#f3e2dc] text-[#a2452f]",
  blank: "bg-paper2 text-muted",
};

export function StatusChip({ status }: { status: FieldStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

export function KeyBadge({ status }: { status: "official" | "suggested" }) {
  return status === "official" ? (
    <span className="rounded-full bg-[#e3eee7] px-2.5 py-0.5 text-xs font-semibold text-green">إجابة معتمدة (من المستودع)</span>
  ) : (
    <span className="rounded-full bg-goldlight px-2.5 py-0.5 text-xs font-semibold text-[#8a6430]">إجابة نموذجية مقترحة</span>
  );
}

export function ResultView({ result }: { result: ExamResult }) {
  const byId = new Map(result.fields.map((f) => [f.id, f]));
  const sections = Object.keys(SECTION_LABEL) as SectionId[];
  return (
    <div className="grid gap-6">
      <section className="card p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="m-0 text-sm text-muted">اسم الطالب</p>
            <h2 className="m-0 text-2xl font-bold text-green">{result.name}</h2>
          </div>
          <div className="flex items-end gap-5">
            <div className="text-center">
              <div className="text-5xl font-bold leading-none text-green">
                {fmt(result.earned)}
                <span className="text-xl font-medium text-muted"> / {fmt(result.max)}</span>
              </div>
              <div className="mt-2 text-sm text-muted">العلامة النهائية</div>
            </div>
            <div className="rounded-2xl bg-goldlight px-4 py-3 text-center">
              <div className="text-2xl font-bold text-[#7a5a2b]">{fmt(result.percent)}%</div>
              <div className="text-xs text-[#7a5a2b]">النسبة المئوية</div>
            </div>
            <div className="rounded-2xl bg-[#e8efea] px-4 py-3 text-center">
              <div className="text-xl font-bold text-green">{result.gradeLabel}</div>
              <div className="text-xs text-green">التقدير</div>
            </div>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(["correct", "partial", "wrong", "blank"] as FieldStatus[]).map((s) => (
            <div key={s} className="rounded-xl border border-line bg-paper px-3 py-2 text-center">
              <div className="text-2xl font-bold">{result.counts[s]}</div>
              <div className="text-xs text-muted">إجابات {STATUS_LABEL[s]}</div>
            </div>
          ))}
        </div>
        <p className="mb-0 mt-2 text-xs text-muted">تُحسب الإجابات بحسب خانات الإجابة في فروع الأسئلة (الخانة الواحدة قد تنال علامة جزئية).</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {sections.map((s) => {
            const v = result.sections[s];
            const pct = v.max ? (v.earned / v.max) * 100 : 0;
            return (
              <div key={s} className={`sec-${s} rounded-xl border border-line p-3`} style={{ background: "var(--sec-bg)" }}>
                <div className="mb-2 flex items-center justify-between text-sm font-semibold" style={{ color: "var(--sec)" }}>
                  <span className="inline-flex items-center gap-2">
                    <SectionIcon section={s} width={18} height={18} />
                    {SECTION_LABEL[s]}
                  </span>
                  <span>
                    {fmt(v.earned)} / {fmt(v.max)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/70">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--sec)" }} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {result.lessons.map((l) => (
            <div key={l.id} className="rounded-xl border border-line bg-paper px-3 py-2">
              <div className="flex items-center justify-between gap-2 text-sm font-semibold text-green">
                <span>{l.title}</span>
                <span>{fmt(l.awarded)} / {fmt(l.max)}</span>
              </div>
            </div>
          ))}
        </div>
        <p className="mb-0 mt-2 text-xs text-muted">لا توجد أسئلة مشتركة بين درسين؛ مجموع الدروس يساوي العلامة الكلية.</p>
        <p className="mb-0 mt-4 rounded-xl bg-paper2 px-3 py-2 text-sm text-muted">
          الإجابات النصية تُصحَّح آلياً بمطابقة الكلمات الدالة والمعنى؛ فإن رأيت أن إجابتك صحيحة وصياغتها مختلفة فاعرضها على المعلم لمراجعتها.
        </p>
      </section>

      {ORDERED_QUESTIONS.map((q, qi) => {
        const qe = q.parts.reduce((s, p) => s + p.fields.reduce((a, f) => a + (byId.get(f.id)?.earned ?? 0), 0), 0);
        return (
          <details key={q.id} open className={`sec-${q.section} card overflow-hidden`}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 sm:px-6" style={{ background: "var(--sec-bg)" }}>
              <span className="flex items-center gap-3 font-bold" style={{ color: "var(--sec)" }}>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-card">{qi + 1}</span>
                <span>السؤال {qi + 1}</span>
                <span className="hidden items-center gap-1.5 text-sm font-semibold sm:inline-flex">
                  <SectionIcon section={q.section} width={16} height={16} />
                  {SECTION_LABEL[q.section]}
                </span>
              </span>
              <span className="rounded-full bg-card px-3 py-1 text-sm font-bold" style={{ color: "var(--sec)" }}>
                {fmt(qe)} / {fmt(questionMarks(q))}
              </span>
            </summary>
            <div className="grid gap-4 px-4 py-4 sm:px-6">
              {q.intro && <p className="m-0 font-medium">{q.intro}</p>}
              {q.passage && <PassageView passage={q.passage} />}
              {q.parts.map((p) => {
                const pe = p.fields.reduce((a, f) => a + (byId.get(f.id)?.earned ?? 0), 0);
                return (
                  <section key={p.id} className="rounded-xl border border-line p-4">
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                      <h3 className="m-0 flex items-start gap-2 text-base font-semibold leading-8">
                        <span className="grid h-7 min-w-7 place-items-center rounded-lg bg-paper2 px-1 text-sm font-bold" style={{ color: "var(--sec)" }}>
                          {p.label}
                        </span>
                        <span className="whitespace-pre-line">{p.prompt}</span>
                      </h3>
                      <span className="rounded-full bg-paper2 px-3 py-0.5 text-sm font-bold">
                        {fmt(pe)} / {fmt(partMarks(p))}
                      </span>
                    </div>
                    <div className="grid gap-3">
                      {p.fields.map((f) => {
                        const r = byId.get(f.id);
                        if (!r) return null;
                        const note = tagNote(f.tag, r.status);
                        return (
                          <div key={f.id} className="rounded-lg bg-paper px-3 py-2.5 text-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-semibold">{f.label ?? "الإجابة"}</span>
                              <span className="flex items-center gap-2">
                                <StatusChip status={r.status} />
                                <span className="font-bold">
                                  {fmt(r.earned)} / {fmt(r.marks)}
                                </span>
                              </span>
                            </div>
                            <dl className="m-0 mt-2 grid gap-1">
                              <div className="flex gap-2">
                                <dt className="shrink-0 text-muted">إجابتك:</dt>
                                <dd className="m-0 whitespace-pre-wrap">{r.student || "لم تُجب عن هذه الخانة"}</dd>
                              </div>
                              <div className="flex gap-2">
                                <dt className="shrink-0 text-muted">الإجابة النموذجية:</dt>
                                <dd className="m-0 whitespace-pre-wrap text-green">{r.model}</dd>
                              </div>
                              {note && (
                                <div className="flex gap-2">
                                  <dt className="shrink-0 text-muted">ملاحظة:</dt>
                                  <dd className="m-0 text-[#a2452f]">{note}</dd>
                                </div>
                              )}
                            </dl>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-3 grid gap-2 rounded-xl border border-line bg-paper2 p-3 text-sm leading-7">
                      <div className="flex flex-wrap items-center gap-2">
                        <KeyBadge status={p.key.status} />
                        <span className="text-xs text-muted">{p.key.statusNote}</span>
                      </div>
                      <p className="m-0">
                        <b>القاعدة أو الدليل: </b>
                        {p.key.basis}
                      </p>
                      <p className="m-0">
                        <b>التفسير والتصحيح: </b>
                        {p.key.explanation}
                      </p>
                      <p className="m-0">
                        <b>توزيع العلامات: </b>
                        {p.key.rubric}
                      </p>
                    </div>
                  </section>
                );
              })}
            </div>
          </details>
        );
      })}
    </div>
  );
}

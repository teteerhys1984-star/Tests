import { useMemo } from "react";
import { ALL_BRANCHES, QUESTIONS } from "../data/questions";
import type { StudentAnswer } from "../data/types";
import { describeCorrect, describeStudent, fmt, rubric, type Line, type Status } from "../lib/grading";
import { buildReport, downloadTxt, evaluate, LETTERS, safeName, statusAr } from "../lib/report";
import { Rich } from "../lib/math";
import { Figure } from "./figures";

const STY: Record<Status, string> = {
  full: "bg-ok-50 text-ok border-ok/30",
  partial: "bg-amber-50 text-[#8a5a00] border-amber/50",
  zero: "bg-bad-50 text-bad border-bad/30",
  blank: "bg-paper text-muted border-line",
};

export function LinesView({ lines }: { lines: Line[] }) {
  return (
    <ul className="space-y-1.5">
      {lines.map((l, i) => (
        <li key={i} className="leading-8">
          {l.label && <><span className="font-semibold text-muted"><Rich text={l.label} /></span><span className="mx-2 text-muted">←</span></>}
          {l.ltr ? <bdi dir="ltr" className="ltr-field rounded-md bg-paper px-2 py-0.5 font-medium">{l.value}</bdi> : <Rich text={l.value} />}
        </li>
      ))}
    </ul>
  );
}

function Ring({ pct }: { pct: number }) {
  const r = 54, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 140 140" className="h-36 w-36 sm:h-44 sm:w-44" role="img" aria-label={`النسبة ${fmt(pct)}%`}>
      <circle cx={70} cy={70} r={r} fill="none" stroke="rgba(255,255,255,.16)" strokeWidth={12} />
      <circle cx={70} cy={70} r={r} fill="none" stroke="#ffb020" strokeWidth={12} strokeLinecap="round" strokeDasharray={`${(c * pct) / 100} ${c}`} transform="rotate(-90 70 70)" />
      <text x={70} y={78} textAnchor="middle" fontSize={30} fontWeight={700} fill="#fff" direction="ltr">{fmt(pct)}%</text>
    </svg>
  );
}

export function ResultsView({ name, attemptNo, answers, teacher, onNew }: { name: string; attemptNo: number; answers: Record<string, StudentAnswer>; teacher?: boolean; onNew?: () => void }) {
  const ev = useMemo(() => evaluate(answers), [answers]);
  const msg = ev.total >= 90 ? "أداء مبهر! فهمك للحركة والقوة ممتاز." : ev.total >= 70 ? "أداء جيد جداً، راجع الفروع التي نقصت علامتها." : ev.total >= 50 ? "بداية جيدة، الشرح أدناه سيساعدك على التحسّن." : "لا بأس، اقرأ الشرح لكل فرع وأعد المحاولة بثقة.";
  const download = () => downloadTxt(`تقرير-الفيزياء-${safeName(name)}-محاولة${attemptNo}.txt`, buildReport(name, attemptNo, answers));

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[28px] bg-ink p-6 text-white sm:p-8 print:bg-white print:text-ink print:border print:border-line">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
          <div className="text-center sm:text-start">
            <p className="text-sm font-semibold text-amber">نتيجة الاختبار</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{name}</h1>
            <p className="mt-1 text-sm text-white/70 print:text-muted">المحاولة رقم <bdi dir="ltr">{attemptNo}</bdi></p>
            <p className="mt-4 max-w-md text-white/90 print:text-ink">{msg}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start no-print">
              <button className="btn btn-amber" onClick={download}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 21h16" /></svg>
                تنزيل تقرير TXT
              </button>
              <button className="btn border border-white/30 text-white hover:bg-white/10" onClick={() => window.print()}>طباعة</button>
              {onNew && <button className="btn border border-white/30 text-white hover:bg-white/10" onClick={onNew}>محاولة جديدة</button>}
            </div>
          </div>
          <div className="flex items-center gap-5">
            <Ring pct={ev.total} />
            <div className="text-center">
              <div className="text-5xl font-bold leading-none text-white print:text-ink" dir="ltr">{fmt(ev.total)}</div>
              <div className="mt-1 text-white/70 print:text-muted" dir="ltr">/ 100</div>
            </div>
          </div>
        </div>
        <dl className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([["full", "صحيح كاملاً"], ["partial", "علامة جزئية"], ["zero", "غير صحيح"], ["blank", "غير مجاب"]] as const).map(([k, t]) => (
            <div key={k} className="rounded-2xl bg-white/10 p-3 text-center print:border print:border-line print:bg-white">
              <dd className="text-2xl font-bold" dir="ltr">{ev.counts[k]}</dd>
              <dt className="text-xs text-white/75 print:text-muted">{t} (من 45 فرعاً)</dt>
            </div>
          ))}
        </dl>
      </section>

      {QUESTIONS.map((q) => {
        const rs = ev.rows.filter((r) => r.q === q.n);
        const sub = rs.reduce((s, r) => s + r.g.score, 0);
        const mx = rs.reduce((s, r) => s + r.g.max, 0);
        return (
          <section key={q.n} className="card overflow-hidden">
            <header className="flex items-center justify-between bg-brand-50 px-5 py-3">
              <h2 className="text-lg font-bold">السؤال <bdi dir="ltr">{q.n}</bdi></h2>
              <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-brand" dir="ltr">{fmt(sub)} / {fmt(mx)}</span>
            </header>
            <div className="divide-y divide-line">
              {rs.map((r) => {
                const b = ALL_BRANCHES.find((x) => x.b.id === r.id)!.b;
                return (
                  <article key={r.id} className="p-4 sm:p-6" data-result={r.id}>
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-start gap-3">
                        <span className="grid h-8 w-8 flex-none place-items-center rounded-lg bg-ink text-sm font-bold text-white">{LETTERS[r.idx]}</span>
                        <p className="pt-0.5 font-semibold leading-8"><Rich text={b.prompt} /></p>
                      </div>
                      <span className={`rounded-full border px-3 py-1 text-sm font-bold ${STY[r.g.status]}`}>
                        {statusAr(r.g.status)} · <bdi dir="ltr">{fmt(r.g.score)} / {fmt(r.g.max)}</bdi>
                      </span>
                    </div>
                    {b.fig && <div className="mb-3 max-w-md rounded-xl border border-line p-2"><Figure spec={b.fig} /></div>}
                    <div className="grid gap-3 lg:grid-cols-2">
                      <div className="rounded-2xl border border-line bg-paper/60 p-4">
                        <h4 className="mb-2 text-sm font-bold text-muted">إجابتك</h4>
                        <LinesView lines={describeStudent(b, answers[r.id])} />
                      </div>
                      <div className="rounded-2xl border border-ok/30 bg-ok-50/60 p-4">
                        <h4 className="mb-2 text-sm font-bold text-ok">الإجابة الصحيحة</h4>
                        <LinesView lines={describeCorrect(b, r.key)} />
                      </div>
                    </div>
                    {r.g.parts && (
                      <div className="mt-3 overflow-x-auto rounded-2xl border border-line">
                        <table className="w-full text-sm">
                          <thead className="bg-paper text-muted"><tr><th className="p-2 text-start">بند التقييم</th><th className="p-2 text-start">العلامة</th><th className="p-2 text-start">الملاحظة</th></tr></thead>
                          <tbody>
                            {r.g.parts.map((p) => (
                              <tr key={p.label} className="border-t border-line"><td className="p-2 font-semibold">{p.label}</td><td className="p-2" dir="ltr" style={{ textAlign: "right" }}>{fmt(p.got)} / {fmt(p.max)}</td><td className="p-2 text-muted">{p.note}</td></tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    <div className="mt-3 rounded-2xl bg-brand-50 p-4 leading-8">
                      <h4 className="mb-1 text-sm font-bold text-brand">الشرح العلمي</h4>
                      <Rich text={r.key.explain} />
                      <p className="mt-2 text-xs text-muted">المصدر: {r.key.source.lesson} — ص <bdi dir="ltr">{r.key.source.pages}</bdi></p>
                    </div>
                    {teacher && (
                      <ul className="mt-2 list-disc ps-6 text-xs text-muted">{rubric(r.key).map((t, i) => <li key={i}>{t}</li>)}</ul>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

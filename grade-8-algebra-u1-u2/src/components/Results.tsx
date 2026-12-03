import { useMemo } from "react";
import { QUESTIONS, type Item } from "../data/exam";
import { gradeExam, type AnswerValue, type Answers } from "../lib/grade";
import { buildReport, gradeLabel, lessonRows, summarize } from "../lib/report";
import type { SendStatus } from "../lib/submit";
import { Math as Tex, Rich } from "./Math";
import { ContactStrip } from "./ContactStrip";
import { SoundIcon } from "./icons";

interface Props {
  name: string;
  answers: Answers;
  startTs: number;
  submittedAt: number;
  muted: boolean;
  sendStatus: SendStatus;
  onResend: () => void;
  onToggleMute: () => void;
  onOpenTeacher: () => void;
}

const pad = (n: number) => String(n).padStart(2, "0");

function clock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60]
    .map(pad)
    .join(":");
}

function stamp(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} — ${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

const SEND_TEXT: Record<SendStatus, string> = {
  idle: "النتيجة جاهزة للإرسال إلى المعلّم (Google Sheets).",
  sending: "جارٍ إرسال النتيجة إلى المعلّم…",
  success: "أُرسلت النتيجة إلى المعلّم بنجاح.",
  failed: "تعذّر إرسال النتيجة الآن — ستُعاد تلقائياً عند إعادة تحميل الصفحة.",
};

function AnswerView({ item, value }: { item: Item; value: AnswerValue | undefined }) {
  if (value === undefined || value === null)
    return <span className="text-[13px] text-papermuted">(لم تُجب)</span>;

  if (item.kind === "input")
    return (
      <span dir="ltr" className="font-mono text-[15px] font-medium text-paperink">
        {String(value)}
      </span>
    );

  if (item.kind === "mc") {
    const o = item.options?.find((x) => x.id === value);
    if (!o) return <span className="text-[13px]">{String(value)}</span>;
    return o.tex ? (
      <Tex tex={o.tex} />
    ) : (
      <span className="text-[13.5px] leading-7">{o.text}</span>
    );
  }

  if (item.kind === "match") {
    const rec = value as Record<string, string>;
    return (
      <ul className="space-y-1">
        {(item.left ?? []).map((l) => {
          const r = item.right?.find((x) => x.id === rec[l.id]);
          return (
            <li key={l.id} className="flex flex-wrap items-center gap-2 text-[13.5px]">
              <Tex tex={l.tex} />
              <span className="text-papermuted">←</span>
              {r ? <Tex tex={r.tex} /> : <span className="text-papermuted">—</span>}
            </li>
          );
        })}
      </ul>
    );
  }

  const seq = Array.isArray(value) ? (value as string[]) : [];
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {seq.map((id, i) => (
        <li key={id} className="flex items-center gap-2 text-[13.5px]">
          {i > 0 && <span className="text-papermuted">‹</span>}
          <Tex tex={item.options?.find((o) => o.id === id)?.tex ?? ""} />
        </li>
      ))}
    </ol>
  );
}

function CorrectView({ item }: { item: Item }) {
  if (item.kind === "input")
    return (
      <span className="flex flex-wrap items-center gap-2">
        <Tex tex={item.correctTex ?? ""} />
        <span dir="ltr" className="font-mono text-[12.5px] text-papermuted">
          {(item.accept ?? []).join(" | ")}
        </span>
      </span>
    );
  if (item.kind === "mc") {
    const o = item.options?.find((x) => x.id === item.correctOption);
    return o?.tex ? (
      <Tex tex={o.tex} />
    ) : (
      <span className="text-[13.5px] leading-7">{o?.text}</span>
    );
  }
  if (item.kind === "match")
    return (
      <ul className="space-y-1">
        {(item.left ?? []).map((l) => {
          const rid = item.pairs?.[l.id];
          const r = item.right?.find((x) => x.id === rid);
          return (
            <li key={l.id} className="flex flex-wrap items-center gap-2 text-[13.5px]">
              <Tex tex={l.tex} />
              <span className="text-papermuted">←</span>
              <Tex tex={r?.tex ?? ""} />
            </li>
          );
        })}
      </ul>
    );
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {(item.sequence ?? []).map((id, i) => (
        <li key={id} className="flex items-center gap-2 text-[13.5px]">
          {i > 0 && <span className="text-papermuted">‹</span>}
          <Tex tex={item.options?.find((o) => o.id === id)?.tex ?? ""} />
        </li>
      ))}
    </ol>
  );
}

export function Results({
  name,
  answers,
  startTs,
  submittedAt,
  muted,
  sendStatus,
  onResend,
  onToggleMute,
  onOpenTeacher,
}: Props) {
  const result = useMemo(() => gradeExam(answers), [answers]);
  const sum = useMemo(() => summarize(result), [result]);
  const lessons = useMemo(() => lessonRows(result), [result]);
  const duration = clock(submittedAt - startTs);

  // التقرير نفسه (نصاً صرفاً) يُنلَّز TXT ويُرسَل في حقل reportText — مصدر واحد.
  const report = useMemo(
    () => buildReport({ name, startTs, submittedAt, answers, result }),
    [name, startTs, submittedAt, answers, result],
  );

  const download = () => {
    const safe = name.trim().replace(/\s+/g, "-").replace(/[\\/:*?"<>|]/g, "") || "طالب";
    const blob = new Blob(["\uFEFF" + report], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `تقرير-اختبار-الجبر-الصف-الثامن-${safe}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-panel/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-3 py-3 sm:px-5">
          <div className="min-w-0">
            <span className="micro text-mint">RESULT SHEET</span>
            <h1 className="truncate text-[16px] font-semibold text-ink">
              اختبار الجبر – الصف الثامن
            </h1>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? "تشغيل الأصوات" : "كتم الأصوات"}
            className="ms-auto grid h-11 w-11 place-items-center rounded-lg border border-line bg-raise text-muted"
          >
            <SoundIcon muted={muted} />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-3 py-6 sm:px-5">
        {/* score slip */}
        <section className="paper plate-in overflow-hidden rounded-xl border border-black/10 shadow-[0_30px_60px_-32px_rgba(0,0,0,.95)]">
          <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <span className="micro text-papermuted">STUDENT · GRADE 8</span>
              <p className="mt-2 text-[clamp(1.4rem,5vw,2rem)] font-light leading-tight text-paperink">
                {name}
              </p>
              <dl className="mt-4 grid gap-x-8 gap-y-2 text-[13.5px] sm:grid-cols-2">
                <div className="flex justify-between gap-3 border-b border-paperink/10 pb-2">
                  <dt className="text-papermuted">تاريخ التسليم</dt>
                  <dd className="font-mono tabular text-paperink">{stamp(submittedAt)}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-paperink/10 pb-2">
                  <dt className="text-papermuted">الزمن المستغرق</dt>
                  <dd dir="ltr" className="font-mono tabular text-paperink">
                    {duration}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-paperink/10 pb-2">
                  <dt className="text-papermuted">البنود المُجابة</dt>
                  <dd className="font-mono tabular text-paperink">
                    {result.answeredCount} / {result.totalCount}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-paperink/10 pb-2">
                  <dt className="text-papermuted">عدد الأسئلة</dt>
                  <dd className="font-mono tabular text-paperink">10</dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-paperink/10 pb-2">
                  <dt className="text-papermuted">النسبة المئوية</dt>
                  <dd dir="ltr" className="font-mono tabular text-paperink">
                    {sum.percentage}%
                  </dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-paperink/10 pb-2">
                  <dt className="text-papermuted">التقدير</dt>
                  <dd className="font-semibold text-[#1f7a5a]">{gradeLabel(sum.percentage)}</dd>
                </div>
              </dl>
            </div>

            <div className="flex items-end justify-start gap-3 border-t border-paperink/15 pt-4 lg:border-t-0 lg:border-s lg:ps-7 lg:pt-0">
              <span
                dir="ltr"
                className="font-mono text-[clamp(3.5rem,17vw,6rem)] font-light leading-none tabular text-[#1f7a5a]"
              >
                {result.total}
              </span>
              <span className="pb-2 font-mono text-2xl text-papermuted">/100</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-paperink/15 bg-paper2/70 px-5 py-3.5 sm:px-7">
            <button
              type="button"
              onClick={download}
              className="flex h-12 items-center gap-2 rounded-lg bg-[#1f7a5a] px-5 text-[14px] font-bold text-white transition-transform active:scale-[.99]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M12 3v10.6l3.3-3.3 1.4 1.4L12 17.4l-4.7-5.7 1.4-1.4L12 13.6V3h0zM5 19h14v2H5z" />
              </svg>
              تحميل التقرير (TXT)
            </button>
            <button
              type="button"
              onClick={onOpenTeacher}
              className="h-12 rounded-lg border border-paperink/25 px-5 text-[14px] font-semibold text-paperink"
            >
              لوحة المعلم
            </button>
          </div>
        </section>

        {/* توزيع العلامات حسب الدروس */}
        <section
          className="paper plate-in overflow-hidden rounded-xl border border-black/10 shadow-[0_24px_50px_-34px_rgba(0,0,0,.9)]"
          aria-label="توزيع العلامات حسب الدروس"
        >
          <div className="border-b border-paperink/15 px-4 py-3.5 sm:px-6">
            <span className="micro text-papermuted">LESSON BREAKDOWN</span>
            <h2 className="mt-1 text-[15.5px] font-semibold text-paperink">
              توزيع العلامات حسب الدروس
            </h2>
          </div>
          <ul className="px-4 py-2 sm:px-6">
            {lessons.map((l) => (
              <li
                key={l.title}
                className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-paperink/10 py-2.5 last:border-b-0"
              >
                <span className="min-w-0 text-[13px] leading-6 text-paperink">
                  {l.title}
                  <span className="ms-2 text-[11.5px] text-papermuted">{l.unit}</span>
                </span>
                <span dir="ltr" className="font-mono text-[14px] font-medium tabular text-paperink">
                  {l.awarded} / {l.max}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* إرسال النتيجة إلى المعلّم (Google Sheets) */}
        <section
          data-send-status={sendStatus}
          className="overflow-hidden rounded-xl border border-line bg-panel"
          aria-label="إرسال النتيجة إلى المعلّم"
        >
          <div className="flex flex-wrap items-center gap-3 px-4 py-4 sm:px-6">
            <div className="min-w-0 flex-1">
              <span className="micro text-mint">GOOGLE SHEETS</span>
              <p
                className={`mt-1 text-[13.5px] leading-7 ${
                  sendStatus === "success"
                    ? "text-mint"
                    : sendStatus === "failed"
                      ? "text-brass"
                      : "text-muted"
                }`}
                role="status"
              >
                {SEND_TEXT[sendStatus]}
              </p>
            </div>
            <button
              type="button"
              onClick={onResend}
              disabled={sendStatus === "sending"}
              className={`h-12 shrink-0 rounded-lg px-5 text-[14px] font-bold transition-all ${
                sendStatus === "sending"
                  ? "cursor-not-allowed bg-raise text-muted"
                  : "bg-mint text-bench active:scale-[.99]"
              }`}
            >
              {sendStatus === "failed" || sendStatus === "idle"
                ? "إعادة الإرسال"
                : sendStatus === "sending"
                  ? "جارٍ الإرسال…"
                  : "إعادة الإرسال"}
            </button>
          </div>
        </section>

        {QUESTIONS.map((q) => {
          const qr = result.questions.find((x) => x.id === q.id)!;
          return (
            <article
              key={q.id}
              className="paper overflow-hidden rounded-xl border border-black/10 shadow-[0_24px_50px_-34px_rgba(0,0,0,.9)]"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-paperink/15 px-4 py-3.5 sm:px-6">
                <span className="font-mono text-[12px] font-medium tracking-widest text-papermuted">
                  Q{String(q.id).padStart(2, "0")}
                </span>
                <h2 className="text-[15.5px] font-semibold text-paperink">{q.tag}</h2>
                <span
                  className={`ms-auto rounded-full px-3 py-1 font-mono text-[13px] font-bold tabular ${
                    qr.score === qr.max
                      ? "bg-[#1f7a5a]/15 text-[#1f7a5a]"
                      : qr.score > 0
                        ? "bg-[#e7b45a]/25 text-[#8a6417]"
                        : "bg-[#b4462f]/15 text-[#b4462f]"
                  }`}
                >
                  {qr.score} / {qr.max}
                </span>
              </div>

              <div className="px-4 py-3 sm:px-6">
                <p className="text-[11.5px] font-semibold leading-5 text-papermuted">
                  {q.ref.unit} — {q.ref.lesson} · {q.ref.pages}
                  <br />
                  المهارة: {q.ref.skill}
                </p>

                {q.subparts.map((sp) => (
                  <section key={sp.id} className="mt-4 border-t border-paperink/12 pt-3">
                    <div className="flex items-start gap-2.5">
                      <span
                        className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-paperink text-[11px] font-bold text-paper"
                        aria-hidden="true"
                      >
                        {sp.letter}
                      </span>
                      {sp.intro && (
                        <p className="text-[13.5px] leading-7 text-papermuted">
                          <Rich text={sp.intro} />
                        </p>
                      )}
                    </div>

                    {sp.items.map((it) => {
                      const ir = qr.items.find((x) => x.id === it.id)!;
                      return (
                        <div key={it.id} className="mt-3 rounded-lg border border-paperink/12 bg-white/50 p-3 sm:p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[12.5px] font-semibold text-papermuted">
                              <Rich text={it.label ?? "البند"} />
                              {it.tex && (
                                <span className="mx-2 font-normal">
                                  <Tex tex={it.tex} />
                                </span>
                              )}
                            </p>
                            <span
                              className={`rounded-full px-2.5 py-1 font-mono text-[12px] font-bold tabular ${
                                ir.score === ir.max
                                  ? "bg-[#1f7a5a]/15 text-[#1f7a5a]"
                                  : ir.score > 0
                                    ? "bg-[#e7b45a]/25 text-[#8a6417]"
                                    : "bg-[#b4462f]/15 text-[#b4462f]"
                              }`}
                            >
                              {ir.score} / {ir.max}
                            </span>
                          </div>

                          <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-md border border-paperink/15 bg-paper2/60 p-3">
                              <p className="mb-1.5 text-[11.5px] font-bold text-papermuted">
                                إجابة الطالب
                              </p>
                              <div dir="rtl" className="text-paperink">
                                <AnswerView item={it} value={answers[it.id]} />
                              </div>
                            </div>
                            <div className="rounded-md border border-[#1f7a5a]/30 bg-[#1f7a5a]/8 p-3">
                              <p className="mb-1.5 text-[11.5px] font-bold text-[#1f7a5a]">
                                الإجابة الصحيحة
                              </p>
                              <div dir="rtl" className="text-paperink">
                                <CorrectView item={it} />
                              </div>
                            </div>
                          </div>

                          <div className="mt-3 space-y-2">
                            <div className="rounded-md bg-paperink/5 p-3">
                              <p className="mb-1 text-[11.5px] font-bold text-papermuted">
                                الحل المفصّل
                              </p>
                              <p className="text-[13.5px] leading-8 text-paperink">
                                <Rich text={it.solution} />
                              </p>
                            </div>
                            <div className="rounded-md bg-paperink/5 p-3">
                              <p className="mb-1 text-[11.5px] font-bold text-papermuted">
                                القاعدة الرياضية
                              </p>
                              <p className="text-[13.5px] leading-8 text-paperink">
                                <Rich text={it.rule} />
                              </p>
                            </div>
                            <p className="text-[11.5px] leading-6 text-papermuted">
                              المصدر: {q.ref.unit} — {q.ref.lesson} · {q.ref.pages} ·{" "}
                              {q.ref.skill}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </section>
                ))}
              </div>
            </article>
          );
        })}

        <div className="flex flex-wrap gap-3 pb-4">
          <button
            type="button"
            onClick={download}
            className="h-13 flex-1 min-w-[220px] rounded-lg bg-mint px-6 text-[15px] font-bold text-bench sm:flex-none"
          >
            تحميل التقرير (TXT)
          </button>
        </div>
      </main>

      <ContactStrip />
    </div>
  );
}

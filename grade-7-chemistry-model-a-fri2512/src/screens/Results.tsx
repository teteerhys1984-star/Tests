import { questions, TOTAL_MARKS } from "../data/questions";
import { answerKey } from "../data/answers";
import { buildReport, computeResults } from "../lib/results";
import { fmt } from "../lib/grading";
import { RichText, tex } from "../lib/tex";
import { downloadTxt, safeFileName } from "../lib/store";
import type { SendStatus } from "../lib/submit";
import { ContactBar } from "../components/ContactBar";
import { IconDownload, IconLock } from "../components/Icons";

interface Props {
  name: string;
  answers: Record<string, unknown>;
  onTeacher: () => void;
  sendStatus?: SendStatus;
  onResend?: () => void;
}

function nucTex(a: string, z: string, x: string) {
  return "{}^{" + a + "}_" + "{" + z + "}" + "\\mathrm{" + x + "}";
}

function badge(g: { answered: boolean; awarded: number; max: number; correctCount: number; subCount: number }) {
  if (!g.answered) return { t: "غير مجاب", cls: "text-mute border-ink/25 bg-white/70" };
  if (g.correctCount === g.subCount) return { t: "صحيح", cls: "text-ok border-ok/40 bg-ok/10" };
  if (g.awarded > 0) return { t: "إجابة جزئية", cls: "text-copper-2 border-copper/45 bg-copper/10" };
  return { t: "خاطئ", cls: "text-bad border-bad/40 bg-bad/10" };
}

export function Results({ name, answers, onTeacher, sendStatus = "idle", onResend }: Props) {
  const r = computeResults(answers);

  const download = () =>
    downloadTxt(`تقرير-اختبار-الذرة-${safeFileName(name)}.txt`, buildReport(name, answers));

  return (
    <div className="min-h-[100svh]">
      <div className="mx-auto max-w-6xl px-4 pt-6">
        {/* اللوحة العلوية */}
        <header className="rounded-md border border-ink/20 bg-white/70 p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="text-[12.5px] tracking-[0.18em] text-copper">نتيجة الاختبار</p>
              <h1 className="mt-1 font-display text-4xl leading-tight text-ink sm:text-5xl">{name}</h1>
              <p className="mt-1 text-[14px] text-mute">
                الدرس الأول: الذرّة · الوحدة الرابعة · ص 123–130
              </p>
            </div>

            <div className="flex items-end gap-3">
              <div className="text-end">
                <div dir="ltr" className="tnum font-display text-[64px] leading-none text-ink sm:text-[80px]">
                  {fmt(r.score)}
                </div>
                <div className="text-[15px] text-mute">
                  من{" "}
                  <span dir="ltr" className="tnum">
                    {TOTAL_MARKS}
                  </span>{" "}
                  ·{" "}
                  <span dir="ltr" className="tnum">
                    {r.pct}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-ink/15 pt-4">
            {[
              { k: "صحيح", v: r.correct, cls: "text-ok" },
              { k: "خاطئ", v: r.wrong, cls: "text-bad" },
              { k: "غير مجاب", v: r.blank, cls: "text-mute" },
            ].map((s, i) => (
              <div key={s.k} className={"px-2 py-1 " + (i < 2 ? "border-e border-ink/15" : "")}>
                <div className="text-[12px] text-mute">{s.k}</div>
                <div dir="ltr" className={"tnum text-[26px] font-semibold " + s.cls}>
                  {s.v}
                </div>
              </div>
            ))}
          </div>

          <div className="no-print mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={download}
              className="flex h-11 items-center gap-2 rounded-md bg-ink px-5 text-[14.5px] font-semibold text-paper transition-colors hover:bg-ink-2"
            >
              <IconDownload size={17} />
              تنزيل التقرير (TXT)
            </button>
            <button
              type="button"
              onClick={onTeacher}
              className="flex h-11 items-center gap-2 rounded-md border border-ink/25 bg-white/80 px-5 text-[14.5px] font-medium text-ink transition-colors hover:border-copper"
            >
              <IconLock size={16} />
              منطقة المعلم
            </button>
          </div>

          {sendStatus !== "idle" && (
            <div
              role="status"
              data-send-status={sendStatus}
              className="no-print mt-3 flex flex-wrap items-center gap-2.5 text-[13px] text-mute"
            >
              <span className={sendStatus === "success" ? "text-ok" : sendStatus === "failed" ? "text-bad" : ""}>
                {sendStatus === "sending"
                  ? "جارٍ إرسال النتيجة إلى المعلم…"
                  : sendStatus === "success"
                    ? "وصلت النتيجة إلى المعلم."
                    : "تعذّر إرسال النتيجة، وهي محفوظة على هذا الجهاز."}
              </span>
              {sendStatus === "failed" && (
                <button
                  type="button"
                  onClick={onResend}
                  className="rounded-md border border-ink/25 bg-white/80 px-3 py-1.5 text-[13px] font-medium text-ink transition-colors hover:border-copper"
                >
                  إعادة إرسال النتيجة
                </button>
              )}
            </div>
          )}
        </header>

        {/* تفصيل الأسئلة */}
        <div className="mt-8 grid gap-6">
          {questions.map((q) => {
            const qMarks = q.branches.reduce((s, b) => s + b.weight, 0);
            const qGot = q.branches.reduce((s, b) => s + (r.rows[b.id]?.awarded ?? 0), 0);
            return (
              <section key={q.id} className="rounded-md border border-ink/15 bg-white/60">
                <div className="flex items-center justify-between gap-3 border-b border-ink/15 px-4 py-3">
                  <div className="flex items-baseline gap-2.5">
                    <span dir="ltr" className="tnum font-display text-3xl leading-none text-copper">
                      {q.number}
                    </span>
                    <span className="text-[13px] text-mute">السؤال {q.number}</span>
                  </div>
                  <span dir="ltr" className="tnum text-[13.5px] text-ink">
                    {fmt(qGot)} / {fmt(qMarks)}
                  </span>
                </div>

                <div className="px-4">
                  {q.branches.map((b, i) => {
                    const g = r.rows[b.id];
                    const key = answerKey[b.id];
                    const bd = badge(g);
                    return (
                      <div key={b.id} className={i > 0 ? "border-t border-dashed border-ink/20 py-4" : "py-4"}>
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <span dir="ltr" className="tnum text-[13px] font-semibold tracking-widest text-copper">
                            {q.number}.{i + 1}
                          </span>
                          <span className="flex items-center gap-2.5">
                            <span className={"rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium " + bd.cls}>
                              {bd.t}
                            </span>
                            <span dir="ltr" className="tnum text-[12.5px] text-mute">
                              {fmt(g.awarded)} / {fmt(g.max)}
                            </span>
                          </span>
                        </div>

                        <p className="mb-3 text-[15.5px] leading-7 text-ink-3">
                          <RichText text={b.prompt} />
                        </p>

                        <div className="grid gap-2.5 rounded-md bg-paper-2/70 p-3.5">
                          {g.subs.map((s) => (
                            <div key={s.id} className="grid gap-1 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-3">
                              <span className="text-[12.5px] text-mute">{s.label}</span>
                              <div className="text-[14.5px] leading-7">
                                <div>
                                  <span className="text-[12px] text-mute">إجابة الطالب: </span>
                                  <span className="text-ink">
                                    <RichText text={s.student || "—"} />
                                  </span>
                                </div>
                                <div>
                                  <span className="text-[12px] text-mute">الإجابة الصحيحة: </span>
                                  <span className="font-semibold text-ink">
                                    <RichText text={s.correct || "—"} />
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}

                          {key?.answer.kind === "symbol" && (
                            <div className="grid gap-1 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-3">
                              <span className="text-[12.5px] text-mute">الرمز الصحيح</span>
                              <span
                                className="tex text-[16px]"
                                dir="ltr"
                                dangerouslySetInnerHTML={{
                                  __html: tex(nucTex(key.answer.A, key.answer.Z, key.answer.X)),
                                }}
                              />
                            </div>
                          )}

                          <div className="mt-1 border-t border-ink/12 pt-2.5">
                            <span className="text-[12px] text-mute">الشرح: </span>
                            <span className="text-[14.5px] leading-7 text-ink-3">
                              <RichText text={key?.explain ?? ""} />
                            </span>
                          </div>

                          {key?.steps && key.steps.length > 0 && (
                            <ol className="grid gap-1 ps-1">
                              {key.steps.map((st, si) => (
                                <li key={si} className="flex gap-2 text-[13.5px] leading-6 text-mute">
                                  <span dir="ltr" className="tnum text-copper">
                                    {si + 1}.
                                  </span>
                                  <span>
                                    <RichText text={st} />
                                  </span>
                                </li>
                              ))}
                            </ol>
                          )}

                          {g.awarded > 0 && g.awarded < g.max && key?.partial && (
                            <p className="rounded border border-copper/35 bg-copper/8 px-2.5 py-1.5 text-[13px] leading-6 text-copper-2">
                              علامة جزئية: حُسِبت {fmt(g.awarded)} من {fmt(g.max)} — {key.partial}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-md border border-ink/20 bg-paper-2/70 p-4">
          <span className="text-[15px] text-ink">
            المجموع النهائي: <span dir="ltr" className="tnum font-semibold">{fmt(r.score)}</span> من {TOTAL_MARKS}
          </span>
          <span className="text-[13.5px] text-mute">
            أُجيب عن {questions.flatMap((q) => q.branches).length - r.blank} فرعاً من{" "}
            {questions.flatMap((q) => q.branches).length}
          </span>
        </div>
      </div>

      <ContactBar />
    </div>
  );
}



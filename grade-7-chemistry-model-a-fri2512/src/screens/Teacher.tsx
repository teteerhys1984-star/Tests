import { useState } from "react";
import { questions, TOTAL_MARKS } from "../data/questions";
import { answerKey } from "../data/answers";
import { computeResults } from "../lib/results";
import { fmt } from "../lib/grading";
import { RichText, tex } from "../lib/tex";
import { downloadTxt, safeFileName } from "../lib/store";
import { buildReport } from "../lib/results";
import { IconLock, IconPrint, IconDownload } from "../components/Icons";

interface Props {
  name: string;
  answers: Record<string, unknown>;
  onBack: () => void;
}

const PASSWORD = "somer173";

function nucTex(a: string, z: string, x: string) {
  return "{}^{" + a + "}_" + "{" + z + "}" + "\\mathrm{" + x + "}";
}

export function Teacher({ name, answers, onBack }: Props) {
  const [pw, setPw] = useState("");
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState(false);

  if (!authed) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center px-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pw === PASSWORD) {
              setAuthed(true);
              setError(false);
            } else {
              setError(true);
            }
          }}
          className="w-full max-w-sm rounded-md border border-ink/20 bg-white/75 p-6"
        >
          <div className="mb-4 flex items-center gap-2.5 text-ink">
            <IconLock size={20} />
            <h1 className="text-[17px] font-semibold">منطقة المعلم</h1>
          </div>
          <label htmlFor="pw" className="mb-1.5 block text-[13.5px] font-semibold text-ink">
            كلمة المرور
          </label>
          <input
            id="pw"
            type="password"
            dir="ltr"
            autoComplete="current-password"
            value={pw}
            onChange={(e) => {
              setPw(e.target.value);
              setError(false);
            }}
            className="h-12 w-full rounded-md border border-ink/25 bg-white/90 px-4 text-[16px] text-ink outline-none transition-colors focus:border-copper"
          />
          {error && (
            <p role="alert" className="mt-2 text-[13px] text-bad">
              كلمة المرور غير صحيحة.
            </p>
          )}
          <button
            type="submit"
            className="mt-4 h-12 w-full rounded-md bg-ink text-[15.5px] font-semibold text-paper transition-colors hover:bg-ink-2"
          >
            دخول
          </button>
          <button
            type="button"
            onClick={onBack}
            className="mt-3 w-full text-center text-[13.5px] text-mute underline-offset-4 hover:text-ink hover:underline"
          >
            العودة إلى واجهة الطالب
          </button>
        </form>
      </div>
    );
  }

  const r = computeResults(answers);

  return (
    <div className="mx-auto max-w-5xl px-4 pt-6">
      <header className="rounded-md border border-ink/20 bg-white/70 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[12.5px] tracking-[0.18em] text-copper">منطقة المعلم</p>
            <h1 className="mt-1 font-display text-3xl leading-tight text-ink sm:text-4xl">
              مفاتيح الإجابة والشروحات
            </h1>
            <p className="mt-1.5 text-[14px] text-mute">
              الدرس الأول: الذرّة · الوحدة الرابعة · ص 123–130 · 12 سؤالاً و36 فرعاً
            </p>
          </div>
          <div className="no-print flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex h-11 items-center gap-2 rounded-md border border-ink/25 bg-white/85 px-4 text-[14.5px] font-medium text-ink transition-colors hover:border-copper"
            >
              <IconPrint size={17} />
              طباعة التقرير
            </button>
            <button
              type="button"
              onClick={() => downloadTxt(`تقرير-اختبار-الذرة-${safeFileName(name)}.txt`, buildReport(name, answers))}
              className="flex h-11 items-center gap-2 rounded-md border border-ink/25 bg-white/85 px-4 text-[14.5px] font-medium text-ink transition-colors hover:border-copper"
            >
              <IconDownload size={17} />
              تنزيل TXT
            </button>
            <button
              type="button"
              onClick={onBack}
              className="flex h-11 items-center gap-2 rounded-md bg-ink px-4 text-[14.5px] font-semibold text-paper transition-colors hover:bg-ink-2"
            >
              واجهة الطالب
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 border-t border-ink/15 pt-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[14.5px] sm:grid-cols-4">
            <div>
              <dt className="text-[12px] text-mute">اسم الطالب</dt>
              <dd className="font-semibold text-ink">{name || "—"}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-mute">العلامة</dt>
              <dd dir="ltr" className="tnum font-semibold text-ink">
                {fmt(r.score)} / {TOTAL_MARKS}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-mute">النسبة</dt>
              <dd dir="ltr" className="tnum font-semibold text-ink">
                {r.pct}%
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-mute">صحيح / خاطئ / غير مجاب</dt>
              <dd dir="ltr" className="tnum font-semibold text-ink">
                {r.correct} / {r.wrong} / {r.blank}
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="mt-7 grid gap-6">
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
                  <span className="text-[13px] text-mute">{q.source}</span>
                </div>
                <span dir="ltr" className="tnum text-[13.5px]">
                  {fmt(qGot)} / {fmt(qMarks)}
                </span>
              </div>

              <div className="px-4">
                {q.branches.map((b, i) => {
                  const g = r.rows[b.id];
                  const key = answerKey[b.id];
                  const full = g.answered && g.correctCount === g.subCount;
                  const status = !g.answered ? "غير مجاب" : full ? "صحيح" : g.awarded > 0 ? "جزئي" : "خاطئ";
                  return (
                    <article key={b.id} className={i > 0 ? "border-t border-dashed border-ink/20 py-4" : "py-4"}>
                      <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                        <span dir="ltr" className="tnum text-[13px] font-semibold tracking-widest text-copper">
                          {q.number}.{i + 1}
                        </span>
                        <span className="rounded-full border border-ink/20 bg-white/80 px-2.5 py-0.5 text-[11.5px] text-mute">
                          المصدر: {b.source}
                        </span>
                        <span className="rounded-full border border-ink/20 bg-white/80 px-2.5 py-0.5 text-[11.5px] text-mute">
                          المستوى: {b.level}
                        </span>
                        <span className="rounded-full border border-ink/20 bg-white/80 px-2.5 py-0.5 text-[11.5px] text-mute">
                          <span dir="ltr" className="tnum">
                            {fmt(b.weight)}
                          </span>{" "}
                          نقطة
                        </span>
                        <span
                          className={
                            "ms-auto rounded-full border px-2.5 py-0.5 text-[11.5px] " +
                            (!g.answered
                              ? "border-ink/25 text-mute"
                              : full
                                ? "border-ok/40 bg-ok/10 text-ok"
                                : g.awarded > 0
                                  ? "border-copper/45 bg-copper/10 text-copper-2"
                                  : "border-bad/40 bg-bad/10 text-bad")
                          }
                        >
                          {status} · {fmt(g.awarded)}/{fmt(g.max)}
                        </span>
                      </div>

                      <p className="mb-3 text-[15.5px] leading-7 text-ink-3">
                        <RichText text={b.prompt} />
                      </p>

                      <div className="grid gap-3 lg:grid-cols-2">
                        <div className="rounded-md border border-ink/12 bg-paper-2/70 p-3.5">
                          <h3 className="mb-2 text-[12px] tracking-[0.12em] text-mute">مفتاح الإجابة</h3>
                          <ul className="grid gap-1.5">
                            {g.subs.map((s) => (
                              <li key={s.id} className="text-[14.5px] leading-7">
                                <span className="text-[12.5px] text-mute">{s.label}: </span>
                                <span className="font-semibold text-ink">
                                  <RichText text={s.correct || "—"} />
                                </span>
                              </li>
                            ))}
                          </ul>
                          {key?.answer.kind === "symbol" && (
                            <p className="mt-2 text-[14.5px]">
                              <span className="text-[12.5px] text-mute">الرمز: </span>
                              <span
                                className="tex"
                                dir="ltr"
                                dangerouslySetInnerHTML={{ __html: tex(nucTex(key.answer.A, key.answer.Z, key.answer.X)) }}
                              />
                            </p>
                          )}
                          <div className="mt-3 border-t border-ink/12 pt-2.5">
                            <span className="text-[12px] text-mute">الشرح: </span>
                            <span className="text-[14.5px] leading-7 text-ink-3">
                              <RichText text={key?.explain ?? ""} />
                            </span>
                          </div>
                          {key?.steps && key.steps.length > 0 && (
                            <ol className="mt-2 grid gap-1">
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
                          <p className="mt-3 rounded border border-ink/15 bg-white/70 px-2.5 py-1.5 text-[13px] leading-6 text-mute">
                            {key?.partial ?? "علامة كاملة عند الإجابة الصحيحة، ولا علامة عند الخطأ."}
                          </p>
                        </div>

                        <div className="rounded-md border border-ink/12 bg-white/70 p-3.5">
                          <h3 className="mb-2 text-[12px] tracking-[0.12em] text-mute">محاولة الطالب</h3>
                          <ul className="grid gap-1.5">
                            {g.subs.map((s) => (
                              <li key={s.id} className="text-[14.5px] leading-7">
                                <span className="text-[12.5px] text-mute">{s.label}: </span>
                                <span className={s.ok ? "text-ink" : "text-bad"}>
                                  <RichText text={s.student || "—"} />
                                </span>
                              </li>
                            ))}
                          </ul>
                          <p className="mt-3 border-t border-ink/12 pt-2.5 text-[13.5px] text-mute">
                            عدد الأجوبة الصحيحة من الإجمالي:{" "}
                            <span dir="ltr" className="tnum text-ink">
                              {g.correctCount} / {g.subCount}
                            </span>
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <div className="no-print mt-6 flex justify-center pb-6">
        <button
          type="button"
          onClick={onBack}
          className="h-11 rounded-md border border-ink/25 bg-white/85 px-6 text-[14.5px] font-medium text-ink transition-colors hover:border-copper"
        >
          العودة إلى واجهة الطالب
        </button>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import {
  EXAM_TITLE,
  QUESTIONS,
  SECTIONS,
  type Letter,
  type Question,
} from "../data/exam";
import {
  emptyAnswers,
  buildReport,
  gradeAll,
  isFilled,
  type Answers,
  type ExamReport,
} from "../lib/grading";
import { isMuted, play, setMuted } from "../lib/sound";
import { ContactBar, SpeakerIcon } from "./ContactBar";
import { MathBlock, MathInline, Rich } from "./Math";
import { Results } from "./Results";
import { buildPayload, newAttemptId, retryPending, sendWithRetry, type SendStatus, type SubmissionPayload } from "../lib/submit";
import coverImg from "../assets/cover.jpg";

const STATE_KEY = "grade-8-algebra-unit-3-rev:state:v1";
const ATTEMPTS_KEY = "grade-8-algebra-unit-3-rev:attempts:v1";

type Phase = "intro" | "test" | "results";
type Saved = Answers & { phase: Phase; startAt?: string; attemptId?: string; payload?: SubmissionPayload };

const fresh = (): Saved => ({ ...emptyAnswers(), phase: "intro" });

function load(): Saved {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return fresh();
    const p = JSON.parse(raw) as Partial<Saved>;
    return {
      ...emptyAnswers(),
      ...p,
      mcq: p.mcq ?? {},
      fill: p.fill ?? {},
      parts: p.parts ?? {},
      phase: p.phase === "results" || p.phase === "test" ? p.phase : "intro",
    };
  } catch {
    return fresh();
  }
}

function save(s: Saved) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

export function recordAttempt(rep: ExamReport) {
  try {
    const list = JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || "[]") as {
      name: string;
      total: number;
      max: number;
      percent: number;
      scores: { no: number; awarded: number; max: number; status: string }[];
    }[];
    const rec = {
      name: rep.name,
      total: rep.total,
      max: rep.max,
      percent: rep.percent,
      scores: rep.results.map((r) => ({
        no: r.no,
        awarded: r.awarded,
        max: r.max,
        status: r.status,
      })),
    };
    const i = list.findIndex((x) => x.name === rec.name);
    if (i >= 0) list[i] = rec;
    else list.push(rec);
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(list.slice(-40)));
  } catch {
    /* ignore */
  }
}

export function answered(q: Question, a: Answers): boolean {
  if (q.kind === "mcq") return Boolean(a.mcq[q.no]);
  if (q.kind === "fill")
    return q.blanks.some((_, i) => isFilled(a.fill[q.no]?.[i]));
  return q.parts.some((_, i) => {
    const rec = a.parts[q.no]?.[i];
    return Boolean(rec && (isFilled(rec.final) || isFilled(rec.steps)));
  });
}

const kindLabel = (q: Question) => {
  if (q.kind === "mcq") return "اختيار من متعدد · علامتان";
  if (q.kind === "fill") return "ملء فراغات · علامتان";
  return `مسألة · ${q.parts.length} ${q.parts.length > 1 ? "فروع" : "فرع"}`;
};

export default function StudentApp() {
  const [state, setState] = useState<Saved>(load);
  const [muted, setMutedState] = useState(isMuted);
  const [nameError, setNameError] = useState(false);
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [outbox, setOutbox] = useState<SubmissionPayload | null>(() => load().payload ?? null);

  useEffect(() => {
    save(state);
  }, [state]);

  useEffect(() => { void retryPending(); }, []);

  const idx = Math.min(Math.max(state.current, 0), QUESTIONS.length - 1);
  const q = QUESTIONS[idx];
  const doneCount = useMemo(
    () => QUESTIONS.filter((x) => answered(x, state)).length,
    [state],
  );

  const patch = (p: Partial<Saved>) => setState((s) => ({ ...s, ...p }));

  const setMcq = (no: number, letter: Letter) =>
    setState((s) => ({ ...s, mcq: { ...s.mcq, [no]: letter } }));

  const setBlank = (no: number, i: number, v: string) =>
    setState((s) => {
      const cur = s.fill[no] ?? [];
      const next = [...cur];
      next[i] = v;
      return { ...s, fill: { ...s.fill, [no]: next } };
    });

  const setPart = (no: number, i: number, p: { final?: string; steps?: string }) =>
    setState((s) => {
      const next = [...(s.parts[no] ?? [])];
      while (next.length <= i) next.push({ final: "", steps: "" });
      next[i] = { ...next[i], ...p };
      return { ...s, parts: { ...s.parts, [no]: next } };
    });

  const toggleMute = () => {
    const v = !muted;
    setMuted(v);
    setMutedState(v);
  };

  const start = () => {
    if (!state.name.trim()) {
      setNameError(true);
      return;
    }
    play("start");
    patch({ started: true, phase: "test", current: 0, startAt: state.startAt || new Date().toISOString(), attemptId: undefined, payload: undefined });
    setOutbox(null); setSendStatus("idle");
  };

  const submit = () => {
    const rep = gradeAll(state);
    recordAttempt(rep);
    play("submit");
    const submitAt = new Date();
    const startAt = state.startAt ? new Date(state.startAt) : submitAt;
    const attemptId = newAttemptId();
    const reportText = buildReport(rep);
    const payload = buildPayload({ attemptId, studentName: state.name.trim(), startAt, submitAt, answers: state, report: rep, reportText });
    setOutbox(payload); setSendStatus("sending");
    setState((s) => ({ ...s, phase: "results", attemptId, payload }));
    void sendWithRetry(payload).then((ok) => setSendStatus(ok ? "success" : "failed"));
    window.scrollTo({ top: 0 });
  };

  const goto = (i: number) => {
    patch({ current: i });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (state.phase === "results") {
    return (
      <Results
        report={gradeAll(state)}
        sendStatus={sendStatus}
        onResend={() => { if (outbox) { setSendStatus("sending"); void sendWithRetry(outbox).then(ok => setSendStatus(ok ? "success" : "failed")); } }}
        onRestart={() => {
          if (
            window.confirm(
              "سيتم مسح إجاباتك الحالية وبدء اختبار جديد. هل تريد المتابعة؟",
            )
          ) {
            setState(fresh());
            window.scrollTo({ top: 0 });
          }
        }}
        onToggleMute={toggleMute}
        muted={muted}
      />
    );
  }

  if (state.phase === "intro") {
    return (
      <div className="min-h-screen pb-24">
        <div className="mx-auto max-w-5xl px-4 pt-6 sm:pt-12">
          <div className="sheet overflow-hidden">
            <div className="grid md:grid-cols-[1.05fr_1fr]">
              <div className="order-2 p-6 sm:p-9 md:order-1">
                <p className="text-[13px] font-medium tracking-wide text-red">
                  ورقة اختبار · الجبر
                </p>
                <h1 className="mt-2 font-hand text-3xl leading-[1.35] font-bold text-blue-dark sm:text-[3rem]">{EXAM_TITLE}</h1>
                <div className="mt-4 h-px w-24 bg-red/60" />
                <ul className="mt-5 space-y-2 text-[15px] leading-relaxed text-ink-soft">
                  <li>· 15 سؤالاً: اختيار من متعدد، وملء فراغات، ومسائل بخطوات الحل.</li>
                  <li>· العلامة النهائية 100.</li>
                  <li>· تُحفظ إجاباتك تلقائياً ويمكنك العودة إلى أي سؤال.</li>
                </ul>

                <div className="mt-7">
                  <label
                    htmlFor="student-name"
                    className="block text-sm font-bold text-ink"
                  >
                    اسم الطالب <span className="text-red">*</span>
                  </label>
                  <input
                    id="student-name"
                    className="field mt-2 w-full"
                    value={state.name}
                    autoComplete="off"
                    placeholder="اكتب اسمك هنا"
                    onChange={(e) => {
                      setNameError(false);
                      patch({ name: e.target.value });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") start();
                    }}
                  />
                  {nameError && (
                    <p className="mt-2 text-sm font-medium text-red">
                      الرجاء كتابة اسم الطالب قبل بدء الاختبار.
                    </p>
                  )}
                  <button className="btn btn-primary mt-4 w-full sm:w-auto" onClick={start}>
                    بدء الاختبار
                  </button>
                </div>
              </div>

              <div
                className="order-1 min-h-[190px] md:order-2"
                style={{
                  background:
                    "linear-gradient(135deg, #e7eef4 0%, #f7f4ec 55%, #f6e7e4 100%)",
                }}
              >
                <img
                  src={coverImg}
                  alt=""
                  className="h-full w-full object-cover"
                  style={{ objectPosition: "50% 45%" }}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hair bg-card/80 px-4 py-3 text-sm text-ink-soft">
            <span>الأسئلة والفروع مطابقة لورقة الاختبار الأصلية.</span>
            <span className="flex items-center gap-4">
              <button
                className="font-medium text-blue underline underline-offset-4 hover:text-blue-dark"
                onClick={toggleMute}
              >
                {muted ? "تشغيل الصوت" : "كتم الصوت"}
              </button>
              <button
                className="text-[13px] text-ink-soft underline underline-offset-4 hover:text-blue"
                onClick={() => {
                  window.location.hash = "#teacher";
                }}
              >
                منطقة المعلم
              </button>
            </span>
          </div>
        </div>
        <ContactBar />
      </div>
    );
  }

  /* ------------------------- شاشة الاختبار ------------------------- */
  const prevSection = idx > 0 ? QUESTIONS[idx - 1].section : null;
  const showSection = prevSection !== q.section;
  const section = SECTIONS.find((s) => s.id === q.section)!;
  const totalParts = q.kind === "problem" ? q.parts.length : 0;

  return (
    <div className="min-h-screen pb-28">
      <header className="no-print sticky top-0 z-30 border-b border-hair bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-2.5 sm:px-6">
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg leading-tight font-bold text-blue-dark sm:text-xl">
              {EXAM_TITLE}
            </h1>
            <p className="text-[12px] text-ink-soft sm:text-[13px]">
              {state.name} · أجبت {doneCount} من {QUESTIONS.length}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={toggleMute}
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              title={muted ? "تشغيل الصوت" : "كتم الصوت"}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-hair bg-white text-ink-soft hover:border-blue-light hover:text-blue"
            >
              <SpeakerIcon muted={muted} />
            </button>
            <button className="btn btn-red" onClick={submit}>
              تسليم الاختبار
            </button>
          </div>
        </div>

        {/* شريط الأسئلة على الهاتف */}
        <div className="lg:hidden">
          <div className="flex gap-1.5 overflow-x-auto px-3 pb-2 sm:px-6 [scrollbar-width:none]">
            {QUESTIONS.map((x, i) => (
              <button
                key={x.no}
                onClick={() => goto(i)}
                aria-label={`السؤال ${x.no}`}
                data-answered={answered(x, state)}
                data-current={i === idx}
                className="omr-cell h-8 w-8 shrink-0 text-sm"
              >
                {x.no}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-6 px-3 pt-5 sm:px-6">
        <main className="min-w-0 flex-1">
          {showSection && (
            <div className="mb-6 flex items-baseline gap-3">
              <h2 className="font-hand text-2xl font-bold text-blue-dark sm:text-3xl">
                {section.title}
              </h2>
            </div>
          )}

          <section key={q.no} className="sheet sheet-margin animate-rise">
            <span className="q-number" aria-hidden="true">
              {q.no}
            </span>
            <div className="sheet-body px-4 py-5 sm:px-6 sm:py-6">
              <div className="flex flex-wrap items-center gap-2 pb-3 text-[12px] font-bold tracking-wide text-ink-soft">
                <span className="rounded-full bg-blue-wash px-2.5 py-1 text-blue">
                  {q.kind === "mcq"
                    ? "اختر الإجابة الصحيحة"
                    : q.kind === "fill"
                      ? "املأ الفراغ"
                      : "مسألة"}
                </span>
                <span className="rounded-full border border-hair px-2.5 py-1">
                  {kindLabel(q)}
                </span>
                <span className="text-ink-soft/80">
                  السؤال {q.no} من {QUESTIONS.length}
                </span>
              </div>

              <div className="text-[16px] leading-[2] font-medium text-ink sm:text-[17px]">
                {q.kind === "problem" && q.label && (
                  <p className="mb-2 font-hand text-xl font-bold text-blue">
                    {q.label}
                  </p>
                )}
                {q.kind === "problem" ? (
                  q.stem && (
                    <p className="mb-3">
                      <Rich text={q.stem} />
                    </p>
                  )
                ) : (
                  <p>
                    <Rich text={q.prompt} />
                  </p>
                )}
                {q.kind === "fill" && q.block && (
                  <div className="mt-3 rounded-lg bg-paper/70 px-3 py-1">
                    <MathBlock tex={q.block} />
                  </div>
                )}
              </div>

              {q.kind === "mcq" && (
                <div className="mt-5 grid gap-2.5">
                  {q.options.map((o) => {
                    const on = state.mcq[q.no] === o.letter;
                    return (
                      <button
                        key={o.letter}
                        onClick={() => setMcq(q.no, o.letter)}
                        aria-pressed={on}
                        style={{ borderRadius: "8px 16px 10px 14px / 14px 10px 16px 8px" }}
                        className={`flex items-center gap-3 border px-3 py-3 text-right transition ${
                          on
                            ? "border-blue bg-blue text-white shadow-md"
                            : "border-hair bg-white hover:border-blue-light hover:bg-blue-wash"
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded border font-hand text-2xl font-bold ${
                            on
                              ? "border-white/40 bg-white/10 text-white"
                              : "border-hair bg-paper text-blue"
                          }`}
                        >
                          {o.letter}
                        </span>
                        <span
                          dir="ltr"
                          className="math-inline min-w-0 flex-1 text-[17px]"
                        >
                          <MathInline tex={o.tex} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {q.kind === "fill" && (
                <div className="mt-5 grid gap-4">
                  {q.blanks.map((b, i) => (
                    <div key={i}>
                      <label className="block text-sm font-bold text-ink">
                        الفراغ {i + 1}
                        <span className="mr-2 font-normal text-ink-soft">
                          ({b.marks === 1 ? "علامة واحدة" : "علامتان"})
                        </span>
                      </label>
                      <div className="mt-1.5 flex gap-2">
                        <input
                          dir="ltr"
                          autoComplete="off"
                          inputMode="text"
                          className="field flex-1 text-left"
                          style={{ fontFamily: "var(--font-sans)" }}
                          placeholder="........"
                          value={state.fill[q.no]?.[i] ?? ""}
                          onChange={(e) => setBlank(q.no, i, e.target.value)}
                        />
                        <button
                          type="button"
                          title="إدراج أس"
                          aria-label="إدراج أس"
                          className="field w-11 shrink-0 cursor-pointer text-lg font-bold text-blue hover:bg-blue-wash"
                          onClick={() => {
                            const v = state.fill[q.no]?.[i] ?? "";
                            if (!v.endsWith("^")) setBlank(q.no, i, v + "^");
                          }}
                        >
                          ^
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {q.kind === "problem" && (
                <div className="mt-5 space-y-5">
                  {q.parts.map((p, i) => (
                    <div
                      key={i}
                      style={{ borderRadius: "12px 6px 14px 8px / 8px 14px 6px 12px" }}
                      className="border border-hair bg-white/70 p-3.5 sm:p-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[15.5px] leading-[1.95] font-medium">
                          <span className="ml-1 font-bold text-blue">
                            {totalParts > 1 ? `الفرع ${i + 1}:` : "المسألة:"}
                          </span>{" "}
                          <Rich text={p.prompt} />
                        </p>
                        <span className="shrink-0 rounded-md bg-paper px-2 py-0.5 text-[12px] font-bold text-ink-soft">
                          {p.marks} ع
                        </span>
                      </div>

                      <label className="mt-3 block text-[13px] font-bold text-ink">
                        خطوات الحل
                      </label>
                      <textarea
                        dir="rtl"
                        rows={3}
                        className="field mt-1.5 w-full leading-[1.9] resize-y"
                        placeholder=""
                        value={state.parts[q.no]?.[i]?.steps ?? ""}
                        onChange={(e) => setPart(q.no, i, { steps: e.target.value })}
                      />

                      <label className="mt-3 block text-[13px] font-bold text-ink">
                        الإجابة النهائية
                        <span className="mr-2 font-normal text-ink-soft">
                          ({p.finalMarks} ع)
                        </span>
                      </label>
                      <div className="mt-1.5 flex gap-2">
                        <input
                          dir="ltr"
                          autoComplete="off"
                          className="field flex-1 text-left"
                          placeholder="........"
                          value={state.parts[q.no]?.[i]?.final ?? ""}
                          onChange={(e) =>
                            setPart(q.no, i, { final: e.target.value })
                          }
                        />
                        <button
                          type="button"
                          title="إدراج أس"
                          aria-label="إدراج أس"
                          className="field w-11 shrink-0 cursor-pointer text-lg font-bold text-blue hover:bg-blue-wash"
                          onClick={() => {
                            const v = state.parts[q.no]?.[i]?.final ?? "";
                            if (!v.endsWith("^")) setPart(q.no, i, { final: v + "^" });
                          }}
                        >
                          ^
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-hair pt-4">
                <button
                  className="btn btn-ghost"
                  disabled={idx === 0}
                  onClick={() => goto(idx - 1)}
                >
                  ← السابق
                </button>
                {idx < QUESTIONS.length - 1 ? (
                  <button
                    className="btn btn-primary"
                    onClick={() => goto(idx + 1)}
                  >
                    التالي →
                  </button>
                ) : (
                  <button className="btn btn-red" onClick={submit}>
                    تسليم الاختبار
                  </button>
                )}
              </div>
            </div>
          </section>
        </main>

        {/* ورقة الإجابة – ملاحة الأسئلة */}
        <aside className="no-print hidden w-56 shrink-0 lg:block">
          <div className="sticky top-24 rounded-xl border border-hair bg-card p-4 shadow-[0_10px_26px_-24px_rgba(22,35,43,0.7)]">
            <h2 className="font-display text-lg font-bold text-blue-dark">
              ورقة الإجابة
            </h2>
            <p className="mt-0.5 text-[12.5px] text-ink-soft">
              أجبت {doneCount} من {QUESTIONS.length}
            </p>
            <div className="mt-3 grid grid-cols-4 gap-1.5">
              {QUESTIONS.map((x, i) => (
                <button
                  key={x.no}
                  onClick={() => goto(i)}
                  aria-label={`السؤال ${x.no}`}
                  data-answered={answered(x, state)}
                  data-current={i === idx}
                  className="omr-cell"
                >
                  {x.no}
                </button>
              ))}
            </div>
            <div className="mt-3 space-y-1.5 border-t border-hair pt-3 text-[12.5px] text-ink-soft">
              <p className="flex items-center gap-2">
                <span className="inline-block h-3 w-3 rounded-[3px] bg-blue" />{" "}
                تمت الإجابة
              </p>
              <p className="flex items-center gap-2">
                <span className="inline-block h-3 w-3 rounded-[3px] border border-hair bg-white" />{" "}
                لم تُجب بعد
              </p>
            </div>
            <button className="btn btn-red mt-4 w-full" onClick={submit}>
              تسليم الاختبار
            </button>
          </div>
        </aside>
      </div>

      <ContactBar />
    </div>
  );
}

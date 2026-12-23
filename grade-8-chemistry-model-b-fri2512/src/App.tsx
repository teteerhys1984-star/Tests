import React from "react";
import { PART_LABELS, QUESTIONS, TOTAL_MARKS, ALL_PARTS } from "@/data/quiz";
import { buildReport, gradeExam, type AnswerMap, type ExamResult, type PartAnswer } from "@/lib/grading";
import { clearSession, loadMuted, loadSession, saveAttempt, saveMuted, saveSession } from "@/lib/storage";
import { playStart, playSubmit, setMuted as setSoundMuted } from "@/lib/sound";
import {
  buildPayload,
  isPending,
  newAttemptId,
  retryPending,
  sendSubmission,
  type AttemptMeta,
  type SendStatus,
} from "@/lib/submit";
import { PartView } from "@/components/PartView";
import { ContactBar } from "@/components/ContactBar";
import { TeacherArea } from "@/components/TeacherArea";

/* ------------------------------------------------------------------ icons -- */

const FlaskLogo: React.FC<{ className?: string }> = ({ className = "h-6 w-6" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.5 3h5M10.5 3v5.2L5.6 17.9A2.2 2.2 0 0 0 7.6 21h8.8a2.2 2.2 0 0 0 2-3.1L13.5 8.2V3" />
    <path d="M7.6 15.5h8.8" />
  </svg>
);

const SoundIcon: React.FC<{ muted: boolean }> = ({ muted }) => (
  <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
    {muted ? (
      <>
        <path d="M11 5 6 9H3v6h3l5 4V5z" />
        <path d="M17 9l4 6M21 9l-4 6" />
      </>
    ) : (
      <>
        <path d="M11 5 6 9H3v6h3l5 4V5z" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
      </>
    )}
  </svg>
);

const Bubbles: React.FC = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    {[12, 34, 58, 78, 92].map((left, i) => (
      <span
        key={left}
        className="bubble absolute bottom-0 h-2.5 w-2.5 rounded-full bg-aqua-300/40"
        style={{ left: `${left}%`, animationDelay: `${i * 0.8}s`, animationDuration: `${4 + (i % 3)}s` }}
      />
    ))}
  </div>
);

/* ------------------------------------------------------------- start screen */

export const StartScreen: React.FC<{ onStart: (name: string) => void; existing: string | null }> = ({ onStart, existing }) => {
  const [name, setName] = React.useState(existing ?? "");
  const [error, setError] = React.useState("");
  const valid = name.trim().length >= 2;

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-2xl flex-col justify-center px-4 py-10">
      <div className="surface relative overflow-hidden p-6 sm:p-9 rise">
        <Bubbles />
        <div className="pointer-events-none absolute -left-16 -top-20 h-52 w-52 rounded-full bg-aqua-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-14 h-56 w-56 rounded-full bg-violet-glow/10 blur-3xl" />

        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-aqua-300 to-aqua-600 text-[#04202a] shadow-[0_10px_28px_-14px_rgba(56,211,230,0.9)]">
              <FlaskLogo className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-[1.45rem] font-bold leading-tight text-slate-50 sm:text-[1.6rem]">الكيمياء – الصف الثامن</h1>
              <p className="text-[0.86rem] text-slate-400">اختبار تفاعلي شامل — الوحدة الأولى</p>
            </div>
          </div>

          <p className="mt-5 text-[0.98rem] leading-[2] text-slate-300">
            اختبار يغطّي دروس الوحدة الأولى: بنية الذرّة ومكوّناتها، الروابط الكيميائية بأنواعها، صيغ المركّبات
            والتكافؤات، والتفاعلات الكيميائية ودلائلها. تُحفظ إجاباتك تلقائياً في هذا المتصفح، وتظهر النتائج
            والشروحات بعد التسليم مباشرة.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="chip">12 سؤالاً رئيسياً</span>
            <span className="chip">36 فرعاً</span>
            <span className="chip">{TOTAL_MARKS} درجة</span>
            <span className="chip">4 دروس</span>
          </div>

          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            {[
              ["اختيار من متعدد وصح وخطأ", "مفاهيم وأحكام علمية دقيقة"],
              ["فراغات منسدلة للتعليل", "كل فراغ يُصحَّح بشكل مستقل"],
              ["كتابة الصيغ الكيميائية", "بلوحة كتابة علمية مدمجة"],
              ["مطابقة وتصنيف وقراءة معادلات", "مهارات تطبيقية متدرّجة"],
            ].map(([t, s]) => (
              <div key={t} className="rounded-xl border border-sky-200/10 bg-white/[0.03] px-3.5 py-2.5">
                <div className="text-[0.86rem] font-semibold text-slate-200">{t}</div>
                <div className="mt-0.5 text-[0.76rem] text-slate-400">{s}</div>
              </div>
            ))}
          </div>

          <form
            className="mt-7"
            onSubmit={(e) => {
              e.preventDefault();
              if (!valid) {
                setError("الرجاء كتابة اسم الطالب (حرفان على الأقل).");
                return;
              }
              onStart(name.trim());
            }}
          >
            <label className="mb-2 block text-[0.88rem] font-semibold text-slate-300">اسم الطالب</label>
            <input
              className="w-full rounded-xl border border-sky-200/20 bg-slate-950/70 px-4 py-3 text-[1rem] text-slate-50 outline-none transition focus:border-aqua-400/70 focus:ring-4 focus:ring-aqua-400/15"
              placeholder="اكتب اسمك هنا..."
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              autoComplete="name"
            />
            {error && <div className="mt-2 text-[0.84rem] text-rose-300">{error}</div>}
            <button type="submit" className="btn-primary mt-4 w-full">
              ابدأ الاختبار
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------- exam screen */

const ExamScreen: React.FC<{
  name: string;
  answers: AnswerMap;
  current: number;
  onAnswer: (partId: string, next: PartAnswer) => void;
  onNavigate: (index: number) => void;
  onSubmit: () => void;
}> = ({ answers, current, onAnswer, onNavigate, onSubmit }) => {
  const [showReview, setShowReview] = React.useState(false);
  const question = QUESTIONS[current];
  const answeredCount = ALL_PARTS.filter(({ part }) => {
    const a = answers[part.id];
    if (!a) return false;
    if (part.kind === "mcq") return !!a.mcq;
    if (part.kind === "tf") return typeof a.tf === "boolean";
    if (part.kind === "dropdown") return (a.blanks ?? []).some((b) => b);
    if (part.kind === "input") return !!a.text?.trim();
    if (part.kind === "match") return Object.keys(a.match ?? {}).length > 0;
    if (part.kind === "classify") return Object.keys(a.classify ?? {}).length > 0;
    return false;
  }).length;

  const progress = (answeredCount / ALL_PARTS.length) * 100;
  const firstUnanswered = ALL_PARTS.find(({ part }) => {
    const a = answers[part.id];
    if (!a) return true;
    if (part.kind === "mcq") return !a.mcq;
    if (part.kind === "tf") return typeof a.tf !== "boolean";
    if (part.kind === "dropdown") return !(a.blanks ?? []).some((b) => b);
    if (part.kind === "input") return !a.text?.trim();
    if (part.kind === "match") return Object.keys(a.match ?? {}).length === 0;
    if (part.kind === "classify") return Object.keys(a.classify ?? {}).length === 0;
    return true;
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-5 pb-32">
      {/* progress header */}
      <div className="surface sticky top-[4.4rem] z-20 mb-5 p-3.5 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-[0.9rem] font-semibold text-slate-100">
            السؤال <span className="text-aqua-300">{current + 1}</span> من {QUESTIONS.length}
          </div>
          <div className="text-[0.8rem] text-slate-400">
            الفروع المجابة <span className="font-semibold text-slate-200">{answeredCount}</span> / {ALL_PARTS.length}
            {firstUnanswered && (
              <button
                type="button"
                className="mr-3 text-[0.78rem] text-aqua-300 underline decoration-dotted underline-offset-4 transition hover:text-aqua-200"
                onClick={() => onNavigate(firstUnanswered.qIndex)}
              >
                الفرع غير المجاب التالي
              </button>
            )}
          </div>
        </div>
        <div className="prog-track mt-3">
          <div className="prog-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {QUESTIONS.map((q, i) => {
            const done = q.parts.every((part) => {
              const a = answers[part.id];
              if (!a) return false;
              if (part.kind === "mcq") return !!a.mcq;
              if (part.kind === "tf") return typeof a.tf === "boolean";
              if (part.kind === "dropdown") return (a.blanks ?? []).every((b) => b);
              if (part.kind === "input") return !!a.text?.trim();
              if (part.kind === "match" || part.kind === "classify")
                return Object.keys(a.match ?? a.classify ?? {}).length === (part.pairs ?? part.items ?? []).length;
              return false;
            });
            return (
              <button
                key={q.id}
                type="button"
                className="nav-dot"
                data-answered={done}
                data-current={i === current}
                onClick={() => onNavigate(i)}
                aria-label={`الانتقال إلى السؤال ${i + 1}`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* question card */}
      <div key={question.id} className="surface p-4 sm:p-5 fadein">
        <div className="mb-4 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-aqua-300 to-aqua-600 text-[1rem] font-bold text-[#04202a]">
            {current + 1}
          </span>
          <div className="text-[0.85rem] text-slate-400">
            ثلاثة فروع · {question.parts.reduce((s, p) => s + p.marks, 0)} درجات
          </div>
        </div>

        <div className="grid gap-3.5">
          {question.parts.map((part, pIndex) => (
            <PartView
              key={part.id}
              qIndex={current}
              pIndex={pIndex}
              part={part}
              answer={answers[part.id]}
              onChange={(next) => onAnswer(part.id, next)}
              reviewMode={false}
            />
          ))}
        </div>
      </div>

      {/* navigation */}
      <div className="mt-5 flex items-center justify-between gap-3">
        <button type="button" className="btn-ghost" disabled={current === 0} onClick={() => onNavigate(current - 1)}>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M9 6l6 6-6 6" />
          </svg>
          السابق
        </button>
        <span className="text-[0.8rem] text-slate-500">ثلاثة فروع لكل سؤال</span>
        <button
          type="button"
          className="btn-ghost"
          disabled={current === QUESTIONS.length - 1}
          onClick={() => onNavigate(current + 1)}
        >
          التالي
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      </div>

      {/* submit bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sky-200/10 bg-slate-950/85 px-4 py-3 backdrop-blur-lg no-print">
        <div className="mx-auto flex max-w-3xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-[0.82rem] text-slate-400">
            {answeredCount === ALL_PARTS.length ? (
              <span className="text-aqua-300">تمّت الإجابة عن جميع الفروع. يمكنك التسليم الآن.</span>
            ) : (
              <>
                بقي <span className="font-semibold text-slate-200">{ALL_PARTS.length - answeredCount}</span> فرعاً غير مجاب
              </>
            )}
          </div>
          <button type="button" className="btn-primary w-full sm:w-auto" onClick={() => setShowReview(true)}>
            تسليم الاختبار
          </button>
        </div>
      </div>

      {showReview && (
        <div
          data-review
          className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/70 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface rise max-h-[85vh] w-full max-w-lg overflow-y-auto p-5">
            <h2 className="text-[1.1rem] font-bold text-slate-50">مراجعة الإجابات قبل التسليم</h2>
            <p className="mt-1.5 text-[0.85rem] leading-relaxed text-slate-400">
              {answeredCount === ALL_PARTS.length
                ? "تمّت الإجابة عن جميع الفروع. يمكنك التسليم الآن."
                : `بقي ${ALL_PARTS.length - answeredCount} فرعاً غير مجاب. يمكنك الضغط على أي سؤال للانتقال إليه، أو التسليم كما هو.`}
            </p>
            <div className="mt-4 grid gap-2">
              {QUESTIONS.map((q, qi) => {
                const rows = q.parts.map((part, pi) => {
                  const a = answers[part.id];
                  const done =
                    !!a &&
                    (part.kind === "mcq"
                      ? !!a.mcq
                      : part.kind === "tf"
                        ? typeof a.tf === "boolean"
                        : part.kind === "dropdown"
                          ? (a.blanks ?? []).every((b) => b)
                          : part.kind === "input"
                            ? !!a.text?.trim()
                            : Object.keys(a.match ?? a.classify ?? {}).length === (part.pairs ?? part.items ?? []).length);
                  return { part, pi, done };
                });
                const doneCount = rows.filter((r) => r.done).length;
                return (
                  <div key={q.id} className="rounded-xl border border-sky-200/10 bg-white/[0.03] px-3.5 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[0.88rem] font-semibold text-slate-200">السؤال {qi + 1}</span>
                      <span className={doneCount === 3 ? "text-[0.8rem] text-aqua-300" : "text-[0.8rem] text-amber-300"}>
                        {doneCount} / 3 فروع مجابة
                      </span>
                    </div>
                    {rows.some((r) => !r.done) && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {rows
                          .filter((r) => !r.done)
                          .map((r) => (
                            <button
                              key={r.part.id}
                              type="button"
                              className="btn-ghost !px-2.5 !py-1 text-[0.78rem]"
                              onClick={() => {
                                setShowReview(false);
                                onNavigate(qi);
                              }}
                            >
                              الفرع {PART_LABELS[r.pi]}: {r.part.topic}
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button type="button" className="btn-primary flex-1" onClick={() => { setShowReview(false); onSubmit(); }}>
                تسليم الاختبار
              </button>
              <button type="button" className="btn-ghost flex-1" onClick={() => setShowReview(false)}>
                العودة للإجابة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ----------------------------------------------------------- results screen */

const ScoreRing: React.FC<{ percent: number }> = ({ percent }) => {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const dash = (Math.min(Math.max(percent, 0), 100) / 100) * circ;
  const color = percent >= 75 ? "#4ade9f" : percent >= 50 ? "#38d3e6" : "#fbbf24";
  return (
    <svg viewBox="0 0 128 128" className="h-36 w-36">
      <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="11" />
      <circle
        cx="64"
        cy="64"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="11"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`}
        transform="rotate(-90 64 64)"
        style={{ transition: "stroke-dasharray 0.9s cubic-bezier(0.16,1,0.3,1)" }}
      />
      <text x="64" y="58" textAnchor="middle" fontSize="24" fontWeight="700" fill="#e8eefc" fontFamily="Rubik, sans-serif">
        {percent}%
      </text>
      <text x="64" y="80" textAnchor="middle" fontSize="13" fill="#8fa8c8" fontFamily="IBM Plex Sans Arabic, sans-serif">
        النسبة
      </text>
    </svg>
  );
};

export const ResultsScreen: React.FC<{
  name: string;
  result: ExamResult;
  answers: AnswerMap;
  onRestart: () => void;
  sendStatus?: SendStatus | "idle";
  onResend?: () => void;
}> = ({ name, result, answers, onRestart, sendStatus = "idle", onResend }) => {
  const download = () => {
    const report = buildReport(name, result, answers);
    const blob = new Blob(["\uFEFF" + report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safe = name.replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/\s+/g, "_") || "طالب";
    a.href = url;
    a.download = `نتيجة_الكيمياء_الصف_الثامن_${safe}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const verdict =
    result.percent >= 85
      ? { t: "أداء ممتاز", c: "#4ade9f" }
      : result.percent >= 65
        ? { t: "أداء جيد جداً", c: "#38d3e6" }
        : result.percent >= 50
          ? { t: "أداء مقبول", c: "#fbbf24" }
          : { t: "يحتاج إلى مراجعة", c: "#fb7185" };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="surface rise p-5 sm:p-7">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-7">
          <ScoreRing percent={result.percent} />
          <div className="flex-1 text-center sm:text-right">
            <div className="text-[0.82rem] text-slate-400">اسم الطالب</div>
            <div className="text-[1.3rem] font-bold text-slate-50">{name}</div>
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <span className="chip" style={{ borderColor: `${verdict.c}55`, background: `${verdict.c}1a`, color: verdict.c }}>
                {verdict.t}
              </span>
              <span className="chip">العلامة: {result.total} / {result.totalMarks}</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                ["صحيحة", result.correctCount, "#4ade9f"],
                ["خاطئة", result.wrongCount, "#fb7185"],
                ["غير مجابة", result.unansweredCount, "#fbbf24"],
              ].map(([label, value, color]) => (
                <div key={String(label)} className="rounded-xl border border-sky-200/10 bg-white/[0.03] px-2 py-2.5 text-center">
                  <div className="text-[1.15rem] font-bold" style={{ color: String(color) }}>
                    {String(value)}
                  </div>
                  <div className="text-[0.72rem] text-slate-400">{String(label)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <button type="button" className="btn-primary" onClick={download}>
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />
            </svg>
            تنزيل التقرير TXT
          </button>
          <button type="button" className="btn-ghost" onClick={() => window.print()}>
            طباعة النتيجة
          </button>
          <button type="button" className="btn-ghost" onClick={onRestart}>
            بدء محاولة جديدة
          </button>
        </div>

        {onResend && (
          <div data-review className="mt-3 flex flex-wrap items-center gap-2.5">
            <span className="text-[0.85rem] text-slate-400">
              {sendStatus === "success"
                ? "تم إرسال النتيجة إلى سجل المعلم."
                : sendStatus === "failed"
                  ? "تعذّر إرسال النتيجة. ستُعاد تلقائياً عند فتح الاختبار، أو أعد الإرسال الآن."
                  : sendStatus === "sending"
                    ? "جارٍ إرسال النتيجة..."
                    : "إرسال النتيجة إلى سجل المعلم."}
            </span>
            <button type="button" className="btn-ghost !px-3 !py-1.5 text-[0.82rem]" disabled={sendStatus === "sending"} onClick={onResend}>
              إعادة إرسال النتيجة
            </button>
          </div>
        )}
      </div>

      <div className="mt-5 grid gap-4">
        {QUESTIONS.map((q, qi) => {
          const parts = q.parts.map((p) => result.parts.find((r) => r.partId === p.id)!);
          const qTotal = parts.reduce((s, r) => s + r.score, 0);
          const qMarks = q.parts.reduce((s, p) => s + p.marks, 0);
          return (
            <div key={q.id} className="surface p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-aqua-300 to-aqua-600 text-[0.9rem] font-bold text-[#04202a]">
                    {qi + 1}
                  </span>
                  <span className="text-[0.85rem] text-slate-400">مراجعة السؤال</span>
                </div>
                <span
                  className="rounded-lg border px-2.5 py-1 text-[0.8rem] font-semibold"
                  style={{
                    borderColor: qTotal >= qMarks ? "rgba(74,222,159,0.35)" : "rgba(251,113,133,0.3)",
                    background: qTotal >= qMarks ? "rgba(74,222,159,0.1)" : "rgba(251,113,133,0.08)",
                    color: qTotal >= qMarks ? "#4ade9f" : "#fb7185",
                  }}
                >
                  {qTotal} / {qMarks}
                </span>
              </div>
              <div className="grid gap-3">
                {q.parts.map((part, pi) => (
                  <PartView
                    key={part.id}
                    qIndex={qi}
                    pIndex={pi}
                    part={part}
                    answer={answers[part.id]}
                    result={result.parts.find((r) => r.partId === part.id)}
                    onChange={() => {}}
                    reviewMode
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* --------------------------------------------------------------------- app - */

type Phase = "start" | "exam" | "results";

export default function App() {
  const [route, setRoute] = React.useState<"student" | "teacher">(
    typeof window !== "undefined" && window.location.hash === "#teacher" ? "teacher" : "student",
  );
  const [phase, setPhase] = React.useState<Phase>("start");
  const [name, setName] = React.useState("");
  const [answers, setAnswers] = React.useState<AnswerMap>({});
  const [current, setCurrent] = React.useState(0);
  const [result, setResult] = React.useState<ExamResult | null>(null);
  const [muted, setMutedState] = React.useState(false);
  const [startAt, setStartAt] = React.useState("");
  const [meta, setMeta] = React.useState<AttemptMeta | null>(null);
  const [sendStatus, setSendStatus] = React.useState<SendStatus | "idle">("idle");

  /* restore */
  React.useEffect(() => {
    const m = loadMuted();
    setMutedState(m);
    setSoundMuted(m);
    const session = loadSession();
    if (session) {
      setName(session.name);
      setAnswers(session.answers ?? {});
      setCurrent(session.current ?? 0);
      setStartAt(session.startAt ?? "");
      setMeta(session.meta ?? null);
      if (session.submitted) {
        setResult(gradeExam(session.answers ?? {}));
        setPhase("results");
        if (session.meta?.attemptId && isPending(session.meta.attemptId)) setSendStatus("failed");
      }
    }
    void retryPending().then((sent) => {
      if (sent > 0) setSendStatus("success");
    });
    const onHash = () => setRoute(window.location.hash === "#teacher" ? "teacher" : "student");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  /* autosave */
  React.useEffect(() => {
    if (!name || phase === "start") return;
    saveSession({ name, answers, current, submitted: phase === "results", startAt, meta });
  }, [name, answers, current, phase, startAt, meta]);

  const handleStart = (studentName: string) => {
    const started = new Date().toISOString();
    setStartAt(started);
    setMeta(null);
    setSendStatus("idle");
    setName(studentName);
    setAnswers({});
    setCurrent(0);
    setResult(null);
    setPhase("exam");
    saveSession({ name: studentName, answers: {}, current: 0, submitted: false, startAt: started, meta: null });
    playStart();
    window.scrollTo({ top: 0 });
  };

  const handleAnswer = (partId: string, next: PartAnswer) => {
    setAnswers((prev) => ({ ...prev, [partId]: next }));
  };

  const handleSubmit = () => {
    const res = gradeExam(answers);
    const now = new Date();
    const submitAt = now.toISOString();
    const startedMs = startAt ? Date.parse(startAt) : NaN;
    const attemptMeta: AttemptMeta =
      meta ??
      {
        attemptId: newAttemptId(),
        startAt: startAt || submitAt,
        submitAt,
        elapsedSec: Number.isFinite(startedMs) ? Math.max(0, Math.floor((now.getTime() - startedMs) / 1000)) : 0,
      };
    setMeta(attemptMeta);
    setResult(res);
    setPhase("results");
    saveSession({ name, answers, current, submitted: true, startAt, meta: attemptMeta });
    saveAttempt({
      name,
      total: res.total,
      percent: res.percent,
      correct: res.correctCount,
      wrong: res.wrongCount,
      unanswered: res.unansweredCount,
      answers,
      result: res,
    });
    const payload = buildPayload({ name, answers, result: res, meta: attemptMeta });
    setSendStatus("sending");
    void sendSubmission(payload).then((status) => setSendStatus(status));
    playSubmit();
    window.scrollTo({ top: 0 });
  };

  const handleResend = () => {
    if (!result || !meta) return;
    const payload = buildPayload({ name, answers, result, meta });
    setSendStatus("sending");
    void sendSubmission(payload).then((status) => setSendStatus(status));
  };

  const handleRestart = () => {
    clearSession();
    setStartAt("");
    setMeta(null);
    setSendStatus("idle");
    setName("");
    setAnswers({});
    setCurrent(0);
    setResult(null);
    setPhase("start");
    window.scrollTo({ top: 0 });
  };

  const toggleMute = () => {
    const next = !muted;
    setMutedState(next);
    setSoundMuted(next);
    saveMuted(next);
  };

  if (route === "teacher") {
    return (
      <div className="min-h-screen">
        <div className="lab-bg" />
        <div className="lab-grid" />
        <TeacherArea onExit={() => (window.location.hash = "")} />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="lab-bg" />
      <div className="lab-grid" />

      <header className="no-print sticky top-0 z-30 border-b border-sky-200/10 bg-slate-950/70 backdrop-blur-lg">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-aqua-400/30 bg-aqua-400/10 text-aqua-300">
              <FlaskLogo className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <div className="text-[0.95rem] font-bold text-slate-50">الكيمياء – الصف الثامن</div>
              <div className="text-[0.72rem] text-slate-400">
                {phase === "results" ? "صفحة النتائج" : phase === "exam" ? "الاختبار جارٍ" : "شاشة البداية"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              className="btn-ghost !px-2.5 !py-2"
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              title={muted ? "تشغيل الصوت" : "كتم الصوت"}
            >
              <SoundIcon muted={muted} />
            </button>
            <a
              href="#teacher"
              className="btn-ghost !px-3 !py-2 text-[0.8rem]"
              onClick={() => {
                window.location.hash = "teacher";
                setRoute("teacher");
              }}
            >
              منطقة المعلم
            </a>
          </div>
        </div>

      </header>

      <main>
        {phase === "start" && <StartScreen onStart={handleStart} existing={name || null} />}
        {phase === "exam" && (
          <ExamScreen
            name={name}
            answers={answers}
            current={current}
            onAnswer={handleAnswer}
            onNavigate={(i) => {
              setCurrent(i);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onSubmit={handleSubmit}
          />
        )}
        {phase === "results" && result && (
          <ResultsScreen name={name} result={result} answers={answers} onRestart={handleRestart} sendStatus={sendStatus} onResend={meta ? handleResend : undefined} />
        )}
      </main>

      <div className={phase === "exam" ? "pb-24" : ""}>
        <ContactBar />
      </div>
    </div>
  );
}

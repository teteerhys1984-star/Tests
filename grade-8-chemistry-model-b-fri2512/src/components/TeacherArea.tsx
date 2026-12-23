import React from "react";
import { QUESTIONS, PART_LABELS, TOTAL_MARKS } from "@/data/quiz";
import { describeStudentAnswer, type ExamResult } from "@/lib/grading";
import { deleteAttempt, loadAttempts, type AttemptRecord } from "@/lib/storage";
import { RichText } from "@/lib/sci";
import { FigureView } from "./FigureView";

const TEACHER_PASSWORD = "somer173";

const BackIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

export const TeacherArea: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const [pass, setPass] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [error, setError] = React.useState("");
  const [tab, setTab] = React.useState<"bank" | "results">("bank");
  const [attempts, setAttempts] = React.useState<AttemptRecord[]>([]);
  const [selected, setSelected] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) setAttempts(loadAttempts());
  }, [open]);

  if (!open) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-5">
        <div className="surface p-7 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-flask-400/30 bg-flask-400/10 text-flask-300">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <rect x="4" y="10" width="16" height="10" rx="2.5" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-slate-50">منطقة المعلم</h1>
          <p className="mt-2 text-[0.9rem] leading-relaxed text-slate-400">
            هذه المنطقة منفصلة تماماً عن واجهة الطالب، وتعرض بنك الأسئلة والإجابات ومفاتيح التصحيح ومصادر كل فرع ونتائج الطلاب.
          </p>
          <form
            className="mt-6 grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (pass.trim() === TEACHER_PASSWORD) {
                setOpen(true);
                setError("");
              } else {
                setError("كلمة المرور غير صحيحة.");
              }
            }}
          >
            <input
              type="password"
              className="sci-input !text-center !text-base"
              placeholder="كلمة المرور"
              value={pass}
              onChange={(e) => {
                setPass(e.target.value);
                setError("");
              }}
              autoComplete="off"
            />
            {error && <div className="text-[0.85rem] text-rose-300">{error}</div>}
            <button type="submit" className="btn-flask w-full">
              دخول
            </button>
            <button type="button" className="btn-ghost w-full" onClick={onExit}>
              <BackIcon />
              العودة إلى واجهة الطالب
            </button>
          </form>
        </div>
      </div>
    );
  }

  const bank = (
    <div className="grid gap-5">
      <div className="surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-50">بنك الأسئلة ومفاتيح التصحيح</h2>
            <p className="mt-1 text-[0.85rem] text-slate-400">
              12 سؤالاً رئيسياً · 36 فرعاً · المجموع {TOTAL_MARKS} درجة · الدروس الأول حتى الرابع فقط (ص3–29)
            </p>
          </div>
          <button type="button" className="btn-ghost no-print" onClick={() => window.print()}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M6 9V3h12v6M6 18H4v-6h16v6h-2M8 14h8v7H8z" />
            </svg>
            طباعة
          </button>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {[
            "الدرس الأول: الذرّة والعنصر — 9 فروع",
            "الدرس الثاني: الروابط الكيميائية — 9 فروع",
            "الدرس الثالث: صيغة المركّبات الكيميائيّة — 9 فروع",
            "الدرس الرابع: التفاعلات الكيميائية — 9 فروع",
          ].map((t) => (
            <div key={t} className="rounded-lg border border-sky-200/10 bg-white/[0.03] px-3 py-2 text-[0.83rem] text-slate-300">
              {t}
            </div>
          ))}
        </div>
      </div>

      {QUESTIONS.map((q, qi) => (
        <div key={q.id} className="surface p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-aqua-300 to-aqua-600 text-[0.95rem] font-bold text-[#04202a]">
              {qi + 1}
            </span>
            <div className="text-[0.85rem] text-slate-400">
              المجموع: {q.parts.reduce((s, p) => s + p.marks, 0)} درجة · ثلاثة فروع
            </div>
          </div>
          <div className="grid gap-3">
            {q.parts.map((part, pi) => (
              <div key={part.id} className="surface-soft p-3.5">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-lg border border-aqua-400/30 bg-aqua-400/10 px-2 py-1 text-[0.75rem] font-bold text-aqua-300">
                    {qi + 1} {PART_LABELS[pi]}
                  </span>
                  <span className="text-[0.8rem] font-semibold text-slate-200">{part.topic}</span>
                  <span className="chip !text-[0.72rem]">{part.kind === "mcq" ? "اختيار" : part.kind === "tf" ? "صح/خطأ" : part.kind === "dropdown" ? "فراغات منسدلة" : part.kind === "input" ? "كتابة صيغة" : part.kind === "match" ? "مطابقة" : "تصنيف"}</span>
                  <span className="ml-auto rounded-lg border border-sky-200/12 bg-white/[0.04] px-2 py-1 text-[0.72rem] font-semibold text-slate-400">
                    {part.marks} درجات
                  </span>
                </div>

                <p className="text-[0.98rem] leading-[2] text-slate-100">
                  <RichText text={part.prompt} />
                </p>

                {part.figure && (
                  <div className="mt-3">
                    <FigureView figure={part.figure} />
                  </div>
                )}

                {(part.options ?? []).length > 0 && (
                  <div className="mt-3 grid gap-1.5">
                    {(part.options ?? []).map((o, i) => (
                      <div
                        key={o.id}
                        className={`rounded-lg border px-3 py-1.5 text-[0.88rem] ${
                          o.id === part.answerId
                            ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                            : "border-sky-200/10 bg-white/[0.03] text-slate-300"
                        }`}
                      >
                        <span className="font-semibold">{["أ", "ب", "ج", "د"][i]}) </span>
                        <RichText text={o.text} />
                        {o.id === part.answerId && <span className="mr-2 text-[0.75rem] font-bold">← الإجابة الصحيحة</span>}
                      </div>
                    ))}
                  </div>
                )}

                {part.kind === "tf" && (
                  <div className="mt-3 text-[0.88rem] text-slate-200">
                    الإجابة الصحيحة: <span className="font-bold text-emerald-300">{part.tfAnswer ? "صحيح" : "خطأ"}</span>
                  </div>
                )}

                {part.blanks && (
                  <div className="mt-3 grid gap-1.5">
                    {part.blanks.map((b, i) => (
                      <div key={i} className="rounded-lg border border-sky-200/10 bg-white/[0.03] px-3 py-2">
                        <div className="text-[0.8rem] font-semibold text-aqua-300">الفراغ {i + 1}</div>
                        <div className="mt-1 text-[0.86rem] text-slate-300">
                          جميع الخيارات: {seededJoin(b.options)}
                        </div>
                        <div className="mt-1 text-[0.86rem] text-emerald-200">
                          الإجابة الصحيحة: <RichText text={b.answer} />
                        </div>
                        {b.note && <div className="mt-1 text-[0.78rem] text-slate-500">{b.note}</div>}
                      </div>
                    ))}
                  </div>
                )}

                {part.pairs && (
                  <div className="mt-3 grid gap-1.5">
                    {part.pairs.map((p, i) => (
                      <div key={i} className="rounded-lg border border-sky-200/10 bg-white/[0.03] px-3 py-1.5 text-[0.86rem] text-slate-300">
                        <RichText text={p.left} /> <span className="text-slate-500">←</span>{" "}
                        <span className="font-semibold text-emerald-200">{p.right}</span>
                      </div>
                    ))}
                  </div>
                )}

                {part.items && (
                  <div className="mt-3 grid gap-1.5">
                    {part.items.map((it, i) => (
                      <div key={i} className="rounded-lg border border-sky-200/10 bg-white/[0.03] px-3 py-1.5 text-[0.86rem] text-slate-300">
                        <RichText text={it.text} /> <span className="text-slate-500">←</span>{" "}
                        <span className="font-semibold text-emerald-200">{it.category}</span>
                      </div>
                    ))}
                  </div>
                )}

                {part.input && (
                  <div className="mt-3 grid gap-1.5 text-[0.86rem]">
                    <div className="rounded-lg border border-sky-200/10 bg-white/[0.03] px-3 py-2 text-slate-300">
                      الصيغ المقبولة (متكافئة): <span className="sci font-semibold text-emerald-200">{part.input.accept.join(" / ")}</span>
                      {part.input.partial && (
                        <span className="text-slate-500"> · علامة جزئية عند صحة الرموز مع خطأ الأرقام السفلية</span>
                      )}
                    </div>
                    <div className="rounded-lg border border-sky-200/10 bg-white/[0.03] px-3 py-2 text-slate-300">
                      الإجابة الصحيحة: <RichText text={part.input.answerDisplay} />
                    </div>
                  </div>
                )}

                <div className="mt-3 grid gap-1.5">
                  <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-2 text-[0.85rem] text-slate-200">
                    <span className="font-semibold text-emerald-300">الإجابة: </span>
                    <RichText text={part.answerText} />
                  </div>
                  <div className="rounded-lg border border-flask-400/20 bg-flask-400/[0.07] px-3 py-2 text-[0.84rem] leading-[1.9] text-slate-200">
                    <span className="font-semibold text-flask-300">الشرح: </span>
                    <RichText text={part.explain} />
                  </div>
                  <div className="rounded-lg border border-sky-200/10 bg-white/[0.02] px-3 py-2 text-[0.82rem] text-slate-400">
                    <span className="font-semibold text-slate-300">معيار التصحيح والعلامات الجزئية: </span>
                    <RichText text={part.criteria} />
                  </div>
                  <div className="rounded-lg border border-violet-400/20 bg-violet-400/[0.07] px-3 py-2 text-[0.8rem] text-slate-300">
                    <span className="font-semibold text-violet-300">المصدر: </span>
                    {part.source.lesson} — <span className="text-slate-200">{part.source.pages}</span>
                    <div className="mt-1 text-[0.75rem] text-slate-500">الملف: {part.source.file}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const current = attempts.find((a) => a.name === selected) ?? null;

  const results = (
    <div className="grid gap-4">
      <div className="surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-50">نتائج الطلاب ومحاولاتهم</h2>
            <p className="mt-1 text-[0.85rem] text-slate-400">
              عدد المحاولات المسجّلة محلياً: {attempts.length} — لا تُخزَّن أي بيانات وقت.
            </p>
          </div>
          <button type="button" className="btn-ghost no-print" onClick={() => window.print()}>
            طباعة النتائج
          </button>
        </div>
      </div>

      {attempts.length === 0 && (
        <div className="surface p-6 text-center text-[0.9rem] text-slate-400">
          لا توجد محاولات مسجّلة بعد. تُسجَّل محاولة الطالب عند الضغط على «تسليم الاختبار».
        </div>
      )}

      {attempts.length > 0 && (
        <div className="grid gap-2">
          {attempts.map((a) => (
            <div key={a.name} className="surface-soft flex flex-wrap items-center justify-between gap-3 p-3.5">
              <div>
                <div className="text-[0.98rem] font-semibold text-slate-100">{a.name}</div>
                <div className="mt-1 text-[0.82rem] text-slate-400">
                  {a.total} / {TOTAL_MARKS} · {a.percent}% · صحيح {a.correct} · خاطئ {a.wrong} · غير مجاب {a.unanswered}
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn-ghost !px-3 !py-1.5 text-[0.8rem]" onClick={() => setSelected(a.name === selected ? null : a.name)}>
                  {a.name === selected ? "إخفاء المراجعة" : "مراجعة الإجابات"}
                </button>
                <button
                  type="button"
                  className="btn-ghost !px-3 !py-1.5 text-[0.8rem] !text-rose-300"
                  onClick={() => {
                    deleteAttempt(a.name);
                    setAttempts(loadAttempts());
                    if (selected === a.name) setSelected(null);
                  }}
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {current && (
        <div className="surface p-4 sm:p-5">
          <h3 className="text-[1.05rem] font-bold text-slate-50">مراجعة محاولة: {current.name}</h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {[
              ["العلامة", `${current.total} / ${TOTAL_MARKS}`],
              ["النسبة المئوية", `${current.percent}%`],
              ["الفروع الصحيحة", `${current.correct} من 36`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-sky-200/10 bg-white/[0.03] px-3 py-2 text-[0.85rem]">
                <span className="text-slate-400">{k}: </span>
                <span className="font-semibold text-slate-100">{v}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-2.5">
            {QUESTIONS.map((q, qi) => (
              <div key={q.id} className="rounded-xl border border-sky-200/10 bg-white/[0.02] p-3">
                <div className="mb-2 text-[0.85rem] font-semibold text-aqua-300">السؤال {qi + 1}</div>
                <div className="grid gap-1.5">
                  {q.parts.map((part, pi) => {
                    const res = current.result.parts.find((r) => r.partId === part.id);
                    return (
                      <div key={part.id} className="rounded-lg border border-sky-200/8 bg-white/[0.03] px-3 py-2 text-[0.84rem]">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-slate-200">
                            {qi + 1} {PART_LABELS[pi]} — {part.topic}
                          </span>
                          <span className={res && res.score >= part.marks ? "text-emerald-300" : "text-rose-300"}>
                            {res ? res.score : 0} / {part.marks}
                          </span>
                        </div>
                        <div className="mt-1 text-slate-400">
                          إجابة الطالب: <RichText text={describeStudentAnswer(part, current.answers[part.id])} />
                        </div>
                        <div className="mt-1 text-slate-300">
                          الإجابة الصحيحة: <RichText text={part.answerText} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-flask-400/30 bg-flask-400/10 text-flask-300">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <path d="M9 3h6M10 3v5.5L5.5 18A2 2 0 0 0 7.3 21h9.4a2 2 0 0 0 1.8-3L14 8.5V3" />
              <path d="M7.5 15h9" />
            </svg>
          </span>
          <div>
            <div className="text-[1.05rem] font-bold text-slate-50">منطقة المعلم</div>
            <div className="text-[0.78rem] text-slate-400">الكيمياء – الصف الثامن · الوحدة الأولى</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={tab === "bank" ? "btn-flask" : "btn-ghost"} onClick={() => setTab("bank")}>
            بنك الأسئلة
          </button>
          <button type="button" className={tab === "results" ? "btn-flask" : "btn-ghost"} onClick={() => setTab("results")}>
            نتائج الطلاب
          </button>
          <button type="button" className="btn-ghost" onClick={onExit}>
            <BackIcon />
            واجهة الطالب
          </button>
        </div>
      </div>

      {tab === "bank" ? bank : results}
    </div>
  );
};

function seededJoin(options: string[]): string {
  return options.map((o) => o.replace(/[#@]/g, "")).join(" · ");
}

export type { AttemptRecord, ExamResult };

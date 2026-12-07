import { useMemo, useState } from "react";
import { problems, TOTAL_ITEMS } from "../data/questions";
import { LETTERS } from "../data/types";
import { store, teacherAuth, type AttemptRecord } from "../lib/storage";
import { Rich } from "../lib/math";
import { figures } from "../figures";
import { LockIcon, PrintIcon, ChevronIcon } from "./icons";
import { TEACHER_PASSWORD } from "../config";

const PASSPHRASE = TEACHER_PASSWORD;

function Gate({ onAuth }: { onAuth: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);

  const submit = () => {
    if (pw === PASSPHRASE) {
      teacherAuth.auth();
      onAuth();
    } else {
      setErr(true);
      setTimeout(() => setErr(false), 600);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className={`rounded-xl border border-line bg-surface p-7 text-center shadow-card ${err ? "animate-[pop_0.3s]" : "anim-rise"}`}>
        <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-canvas text-primary border border-line">
          <LockIcon className="h-6 w-6" />
        </span>
        <h2 className="font-display text-lg font-extrabold text-ink">منطقة المعلم</h2>
        <p className="mt-1 text-xs leading-6 text-soft">
          الإجابات النموذجية والحلول التفصيلية وتحليل المشتتات ومحاولات الطلاب — لا يظهر أيٌّ منها للطالب قبل التسليم.
        </p>
        <form
          className="mt-5"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <input
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="كلمة المرور"
            autoFocus
            className={`h-12 w-full rounded-lg border-2 bg-canvas px-4 text-center text-sm outline-none transition-colors focus:border-primary ${
              err ? "border-bad" : "border-line"
            }`}
          />
          {err && <p className="mt-2 text-[11px] font-bold text-bad">كلمة مرور غير صحيحة</p>}
          <button
            type="submit"
            className="mt-3 h-11 w-full rounded-lg bg-primary font-display text-sm font-bold text-white shadow-card transition-all hover:bg-primary-deep active:scale-[0.98]"
          >
            دخول
          </button>
        </form>
        <p className="mt-4 rounded-lg bg-canvas px-3 py-2 text-[10px] leading-5 text-soft">
          ملاحظة أمنية: هذا التطبيق ثابت بلا خادم، فكلمة المرور حاجز واجهة لتسهيل التنظيم فقط وليست حماية حقيقية —
          ولا يُدّعى وجود تشفير أو صلاحيات خادمية.
        </p>
      </div>
    </div>
  );
}

function AttemptCard({ a }: { a: AttemptRecord }) {
  const [open, setOpen] = useState(false);
  const pct = Math.round((a.score / a.total) * 100);
  return (
    <article className="rounded-xl border border-line bg-surface shadow-card print-block">
      <button onClick={() => setOpen(!open)} className="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-start hover:bg-canvas">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-canvas font-display text-sm font-extrabold text-primary border border-line">
          {a.name.charAt(0)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-sm font-bold text-ink">{a.name}</span>
          <span className="text-[10.5px] text-soft" dir="ltr">
            {a.correct}✓ · {a.wrong}✗ · {a.skipped}—
          </span>
        </span>
        <span className="font-display text-sm font-extrabold" dir="ltr" style={{ color: pct >= 70 ? "#4E8B83" : pct >= 50 ? "#C8873A" : "#B95C5C" }}>
          {a.score}/{a.total} · {pct}%
        </span>
        <ChevronIcon dir={open ? "down" : "start"} className="h-4 w-4 text-soft" />
      </button>
      {open && (
        <div className="border-t border-line px-4 py-3">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {a.perProblem.map((s, i) => (
              <span key={i} className={`rounded-md px-2 py-1 font-display text-[10.5px] font-extrabold ${s === 4 ? "bg-[#E4F0E8] text-ok" : s >= 2 ? "bg-[#FBF1E2] text-accent-deep" : "bg-[#F7E9E7] text-bad"}`} dir="ltr">
                م{i + 1}: {s}/4
              </span>
            ))}
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {problems.flatMap((p) =>
              p.items.map((it) => {
                const ans = a.answers[it.id];
                const okAns = ans === it.correct;
                return (
                  <div key={it.id} className="flex items-center gap-2 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-[11px]">
                    <span className="font-display font-extrabold text-soft" dir="ltr">Q{it.id.slice(1)}</span>
                    <span className="flex-1 truncate text-soft">
                      <Rich text={it.prompt.slice(0, 60)} />…
                    </span>
                    <span className={okAns ? "font-bold text-ok" : "font-bold text-bad"} dir="ltr">
                      {ans === undefined ? "—" : LETTERS[ans]} / {LETTERS[it.correct]}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </article>
  );
}

export function TeacherArea({ onBack }: { onBack: () => void }) {
  const [authed, setAuthed] = useState(teacherAuth.isAuthed());
  const [tab, setTab] = useState<"bank" | "attempts">("bank");
  const attempts = useMemo(() => (authed ? [...store.getAttempts()].reverse() : []), [authed]);

  if (!authed) return <Gate onAuth={() => setAuthed(true)} />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="no-print mb-5 flex flex-wrap items-center gap-2">
        <button onClick={onBack} className="h-10 rounded-lg border border-line bg-surface px-4 font-display text-xs font-bold text-soft transition-all hover:border-secondary hover:text-primary active:scale-95">
          ← عودة إلى الاختبار
        </button>
        <div className="flex overflow-hidden rounded-lg border border-line bg-surface">
          <button
            onClick={() => setTab("bank")}
            className={`h-10 px-4 font-display text-xs font-bold transition-colors ${tab === "bank" ? "bg-primary text-white" : "text-soft hover:text-primary"}`}
          >
            بنك الأسئلة والحلول ({TOTAL_ITEMS} فقرة)
          </button>
          <button
            onClick={() => setTab("attempts")}
            className={`h-10 px-4 font-display text-xs font-bold transition-colors ${tab === "attempts" ? "bg-primary text-white" : "text-soft hover:text-primary"}`}
          >
            محاولات الطلاب ({attempts.length})
          </button>
        </div>
        <div className="ms-auto flex gap-2">
          <button onClick={() => window.print()} className="flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-4 font-display text-xs font-bold text-soft transition-all hover:border-secondary hover:text-primary active:scale-95">
            <PrintIcon />
            طباعة
          </button>
          <button
            onClick={() => {
              teacherAuth.logout();
              setAuthed(false);
            }}
            className="h-10 rounded-lg border border-line bg-surface px-4 font-display text-xs font-bold text-soft transition-all hover:border-bad hover:text-bad active:scale-95"
          >
            خروج
          </button>
        </div>
      </div>

      {tab === "attempts" ? (
        <div className="flex flex-col gap-3">
          {attempts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line bg-surface p-10 text-center">
              <p className="font-display text-sm font-bold text-ink">لا توجد محاولات محفوظة بعد</p>
              <p className="mt-1 text-xs leading-6 text-soft">تُحفظ محاولة الطالب محلياً على هذا الجهاز فور ضغطه زر «تسليم الاختبار»، وتظهر هنا للمراجعة.</p>
            </div>
          ) : (
            attempts.map((a) => <AttemptCard key={a.id} a={a} />)
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {problems.map((p) => {
            const Fig = figures[p.figureId];
            return (
              <article key={p.n} className="rounded-xl border border-line bg-surface shadow-card print-block">
                <div className="border-b border-line px-5 py-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary font-display text-base font-extrabold text-white" dir="ltr">
                      {p.n}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-[15px] font-extrabold text-ink">
                        المسألة {p.n}: {p.title}
                      </h3>
                      <div className="mt-1 flex flex-wrap gap-1.5 text-[10px] font-bold">
                        <span className="rounded-full border border-[#D6DFEF] bg-[#EDF1F9] px-2 py-0.5 text-primary">
                          الوحدة {p.unit === 1 ? "الأولى" : "الثانية"} · {p.unitTitle}
                        </span>
                        <span className="rounded-full border border-[#EFDCC0] bg-[#FBF1E2] px-2 py-0.5 text-accent-deep">{p.level}</span>
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] leading-5 text-soft">
                    <span className="font-bold text-teal-deep">الدروس: </span>
                    {p.lessons.join(" · ")}
                  </p>
                  <p className="mt-1 text-[10.5px] leading-5 text-soft" dir="rtl">
                    <span className="font-bold text-primary">المرجع: </span>
                    {p.source}
                  </p>
                </div>

                <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
                  <div>
                    <Fig />
                    <div className="mt-3 rounded-lg border border-line bg-canvas p-3">
                      <p className="mb-1 font-display text-[10.5px] font-bold text-primary">المعطيات المطلوبة</p>
                      <p className="text-[12px] leading-6 text-ink">
                        <Rich text={p.context} />
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    {p.items.map((it) => (
                      <div key={it.id} className="rounded-lg border border-line p-3.5">
                        <p className="text-[12.5px] font-bold leading-6 text-ink">
                          <span className="me-1 inline-grid h-6 w-6 place-items-center rounded-md bg-teal font-display text-[11px] font-extrabold text-white">
                            {it.label}
                          </span>
                          <Rich text={it.prompt} />
                        </p>
                        <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                          {it.choices.map((c, ci) => (
                            <div
                              key={ci}
                              className={`flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-[11.5px] ${
                                ci === it.correct ? "border-ok bg-[#E4F0E8]" : "border-line bg-canvas"
                              }`}
                            >
                              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md font-display text-[10.5px] font-extrabold ${ci === it.correct ? "bg-ok text-white" : "bg-surface text-soft border border-line"}`} dir="ltr">
                                {LETTERS[ci]}
                              </span>
                              <span className="min-w-0 flex-1 leading-5 text-ink">
                                <Rich text={c} />
                              </span>
                              {ci === it.correct && <span className="shrink-0 text-[9.5px] font-extrabold text-ok">الإجابة الصحيحة</span>}
                            </div>
                          ))}
                        </div>
                        <div className="mt-2.5 flex flex-col gap-1.5 text-[11.5px] leading-6">
                          <p className="rounded-md bg-canvas px-2.5 py-2 text-ink">
                            <span className="font-display font-bold text-primary">خطوات الحل والتفسير: </span>
                            <Rich text={it.explanation} />
                          </p>
                          <p className="rounded-md bg-[#E9F2F0] px-2.5 py-2 text-ink">
                            <span className="font-display font-bold text-teal-deep">القاعدة / المبرهنة: </span>
                            <Rich text={it.theorem} />
                          </p>
                          <p className="rounded-md bg-[#FBF1E2] px-2.5 py-2 text-ink">
                            <span className="font-display font-bold text-accent-deep">سبب خطأ المشتتات: </span>
                            <Rich text={it.distractors} />
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

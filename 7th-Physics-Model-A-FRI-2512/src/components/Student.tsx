import { useEffect, useMemo, useRef, useState } from "react";
import { QUESTIONS } from "../data/questions";
import type { StudentAnswer } from "../data/types";
import { progressOf } from "../lib/grading";
import { isMuted, playStart, playSubmit, setMuted } from "../lib/sound";
import { loadAttempts, newId, saveAttempts, useSession, emptySession } from "../lib/store";
import { BranchView, LETTERS } from "./Branches";
import { ContactBar } from "./Contact";
import { ResultsView } from "./Results";

const Icon = {
  atom: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="1.8" fill="currentColor" /><ellipse cx="12" cy="12" rx="10" ry="4" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" /></svg>
  ),
  on: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></svg>,
  off: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z" /><path d="m22 9-6 6m0-6 6 6" /></svg>,
  next: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>,
  prev: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>,
};

function MuteButton() {
  const [m, setM] = useState(isMuted());
  return (
    <button type="button" className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-white text-ink transition hover:bg-brand-50" aria-pressed={m} aria-label={m ? "تشغيل الصوت" : "كتم الصوت"} title={m ? "تشغيل الصوت" : "كتم الصوت"} onClick={() => { setMuted(!m); setM(!m); }}>
      {m ? Icon.off : Icon.on}
    </button>
  );
}

function Hero() {
  return (
    <svg viewBox="0 0 320 320" className="h-auto w-full max-w-[340px]" aria-hidden>
      <g className="orbit-rev" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1.5">
        <circle cx="160" cy="160" r="150" strokeDasharray="3 8" />
        <circle cx="160" cy="10" r="6" fill="#1ea7fd" stroke="none" />
      </g>
      <g className="orbit">
        <ellipse cx="160" cy="160" rx="120" ry="44" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.6" />
        <ellipse cx="160" cy="160" rx="120" ry="44" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.6" transform="rotate(60 160 160)" />
        <ellipse cx="160" cy="160" rx="120" ry="44" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.6" transform="rotate(120 160 160)" />
        <circle cx="280" cy="160" r="9" fill="#ffb020" />
        <circle cx="100" cy="56" r="9" fill="#fff" transform="rotate(0 160 160)" />
        <circle cx="100" cy="264" r="9" fill="#6a4cff" />
      </g>
      <circle cx="160" cy="160" r="26" fill="#ffb020" />
      <circle cx="160" cy="160" r="12" fill="#0e1a3a" />
      <g transform="translate(34 258)" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity=".85">
        <path d="M0 0v-48M0 0h64" /><path d="M0 0 22-14 34-32 60-44" stroke="#ffb020" strokeWidth="3" />
      </g>
    </svg>
  );
}

function Welcome({ initial, onStart }: { initial: string; onStart: (name: string) => void }) {
  const [name, setName] = useState(initial);
  const ok = name.trim().length > 0;
  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10">
      <section className="grid overflow-hidden rounded-[32px] bg-ink text-white md:grid-cols-[1.15fr_.85fr]">
        <div className="p-6 sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-amber">{Icon.atom} الفيزياء · الصف السابع</span>
          <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-5xl">اختبار الحركة والقوة</h1>
          <p className="mt-4 max-w-xl text-lg leading-8 text-white/80">رحلة قصيرة في عالم الفيزياء: حلّل حركة الأجسام، اقرأ المخططات، وامسك زمام القوى. أجب بتركيز، فكل فرع يُحسب بشكل مستقل.</p>
          <ul className="mt-6 grid gap-2 text-sm text-white/85 sm:grid-cols-2">
            {["15 سؤالاً، وفي كل سؤال 3 فروع", "العلامة النهائية من 100", "تُحفظ إجاباتك تلقائياً على جهازك", "النتيجة والشرح يظهران بعد التسليم"].map((t) => (
              <li key={t} className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-amber" />{t}</li>
            ))}
          </ul>
          <form className="mt-8 max-w-md" onSubmit={(e) => { e.preventDefault(); if (ok) onStart(name.trim()); }}>
            <label htmlFor="student-name" className="mb-2 block text-sm font-bold text-white/90">اسم الطالب <span className="text-amber" aria-hidden>*</span></label>
            <input id="student-name" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" placeholder="اكتب اسمك الكامل"
              className="w-full rounded-2xl border-2 border-white/20 bg-white/10 px-4 py-3 text-lg font-medium text-white placeholder:text-white/45 focus:border-amber focus:outline-none" />
            <button type="submit" disabled={!ok} className="btn btn-amber mt-4 w-full py-3.5 text-lg disabled:cursor-not-allowed disabled:opacity-50">
              ابدأ الاختبار {Icon.next}
            </button>
          </form>
        </div>
        <div className="relative hidden place-items-center bg-ink-2 p-8 md:grid"><Hero /></div>
      </section>
      <div className="mt-6 flex items-center justify-between text-sm text-muted">
        <span>اختبر نفسك، وتعلّم من الشرح بعد التسليم.</span>
        <a href="#/teacher" className="font-semibold text-muted underline-offset-4 hover:text-brand hover:underline">منطقة المعلم</a>
      </div>
    </main>
  );
}

function QuestionNav({ cur, setCur, answers }: { cur: number; setCur: (i: number) => void; answers: Record<string, StudentAnswer> }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { (ref.current?.children[cur] as HTMLElement | undefined)?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }, [cur]);
  return (
    <nav aria-label="التنقل بين الأسئلة" className="border-b border-line bg-white/90 backdrop-blur">
      <div ref={ref} className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-2.5 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-6">
        {QUESTIONS.map((q, i) => {
          const ps = q.branches.map((b) => progressOf(b, answers[b.id]));
          const done = ps.every((p) => p === "done");
          const any = ps.some((p) => p !== "none");
          return (
            <button key={q.n} type="button" onClick={() => setCur(i)} aria-current={i === cur ? "step" : undefined}
              aria-label={`السؤال ${q.n}: ${done ? "مكتمل" : any ? "أُجيب عنه جزئياً" : "غير مجاب"}`}
              className={`chip flex h-14 w-12 flex-none flex-col items-center justify-center rounded-2xl border-2 text-base font-bold ${i === cur ? "border-amber" : "border-transparent"} ${done ? "bg-brand text-white" : any ? "bg-brand-100 text-brand" : "bg-paper text-ink"}`}>
              <span dir="ltr">{q.n}</span>
              <span className="mt-1 flex gap-1" aria-hidden>
                {ps.map((p, k) => <span key={k} className={`h-1.5 w-1.5 rounded-full ${p === "done" ? (done ? "bg-white" : "bg-brand") : p === "part" ? "bg-amber" : done ? "bg-white/40" : "bg-[#b9c1dc]"}`} />)}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function Quiz({ name, answers, cur, setCur, setAnswer, onSubmit }: { name: string; answers: Record<string, StudentAnswer>; cur: number; setCur: (i: number) => void; setAnswer: (id: string, a: StudentAnswer) => void; onSubmit: () => void }) {
  const q = QUESTIONS[cur];
  const doneCount = useMemo(() => QUESTIONS.flatMap((x) => x.branches).filter((b) => progressOf(b, answers[b.id]) === "done").length, [answers]);
  const top = useRef<HTMLDivElement>(null);
  const go = (i: number) => { setCur(i); setTimeout(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 30); };
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur no-print">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2 text-brand">{Icon.atom}<span className="hidden font-bold text-ink sm:inline">اختبار الفيزياء</span></div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
              <span className="truncate font-semibold">{name}</span>
              <span className="flex-none text-muted">أُنجز <bdi dir="ltr" className="font-bold text-ink">{doneCount} / 45</bdi> فرعاً</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-brand-100" role="progressbar" aria-valuemin={0} aria-valuemax={45} aria-valuenow={doneCount} aria-label="تقدّم الإجابة">
              <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${(doneCount / 45) * 100}%` }} />
            </div>
          </div>
          <MuteButton />
          <button type="button" className="btn btn-amber px-4 py-2.5 text-sm sm:text-base" onClick={onSubmit}>تسليم الاختبار</button>
        </div>
        <QuestionNav cur={cur} setCur={go} answers={answers} />
      </header>

      <main ref={top} className="mx-auto max-w-6xl scroll-mt-40 px-4 pt-6 sm:px-6">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-2xl font-bold sm:text-3xl">السؤال <bdi dir="ltr" className="text-brand">{q.n}</bdi> <span className="text-lg font-medium text-muted">من <bdi dir="ltr">15</bdi></span></h2>
          <span className="text-sm text-muted">3 فروع مستقلة</span>
        </div>
        <div className="space-y-5">
          {q.branches.map((b, i) => (
            <BranchView key={b.id} b={b} ans={answers[b.id]} letter={LETTERS[i]} qn={q.n} onChange={(a) => setAnswer(b.id, a)} />
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button type="button" className="btn btn-ghost" disabled={cur === 0} style={{ opacity: cur === 0 ? 0.4 : 1 }} onClick={() => go(cur - 1)}>{Icon.prev} السؤال السابق</button>
          {cur < QUESTIONS.length - 1 ? (
            <button type="button" className="btn btn-primary" onClick={() => go(cur + 1)}>السؤال التالي {Icon.next}</button>
          ) : (
            <button type="button" className="btn btn-amber px-8 text-lg" onClick={onSubmit}>تسليم الاختبار</button>
          )}
        </div>
      </main>
    </>
  );
}

export default function Student() {
  const [s, setS] = useSession();
  useEffect(() => { window.scrollTo(0, 0); }, [s.phase]);

  const start = (name: string) => { playStart(); setS((p) => ({ ...p, name, phase: "quiz" })); };
  const setAnswer = (id: string, a: StudentAnswer) => setS((p) => ({ ...p, answers: { ...p.answers, [id]: a } }));
  const submit = () => {
    const list = loadAttempts();
    const no = list.filter((a) => a.name === s.name).length + 1;
    const att = { id: newId(), name: s.name, no, answers: s.answers };
    saveAttempts([...list, att]);
    playSubmit();
    setS((p) => ({ ...p, phase: "results", attemptId: att.id }));
  };
  const again = () => setS((p) => ({ ...emptySession(), name: p.name }));

  let body;
  if (s.phase === "quiz" && s.name) {
    body = <Quiz name={s.name} answers={s.answers} cur={s.cur} setCur={(i) => setS((p) => ({ ...p, cur: i }))} setAnswer={setAnswer} onSubmit={submit} />;
  } else if (s.phase === "results") {
    const att = loadAttempts().find((a) => a.id === s.attemptId);
    body = (
      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <ResultsView name={att?.name ?? s.name} attemptNo={att?.no ?? 1} answers={att?.answers ?? s.answers} onNew={again} />
      </main>
    );
  } else {
    body = <Welcome initial={s.name} onStart={start} />;
  }
  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex-1">{body}</div>
      <ContactBar />
    </div>
  );
}

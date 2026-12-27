import { useEffect, useMemo, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Send, Volume2, VolumeX } from "lucide-react";
import { ALL_SUBS, QUESTIONS, type Question, type Sub } from "../data/exam";
import { itemProgress, subStatus, type Answers } from "../lib/marking";
import { BookMark, Sparkle } from "./art";
import { SubControl } from "./controls";

const BADGE = [
  "bg-lav-500 text-white",
  "bg-aqua-500 text-white",
  "bg-blush-500 text-white",
  "bg-lav-500 text-white",
  "bg-aqua-500 text-white",
  "bg-blush-500 text-white",
  "bg-sun-400 text-ink",
];

const SPEAKER: Record<string, string> = {
  Dad: "bg-lav-200 text-lav-700",
  Sam: "bg-aqua-200 text-aqua-700",
  Sara: "bg-blush-200 text-blush-600",
  Grandpa: "bg-sun-300 text-ink",
  Mona: "bg-blush-100 text-blush-600",
  Mum: "bg-lav-100 text-lav-700",
};

function Passage({ q }: { q: Question }) {
  const p = q.passage!;
  return (
    <section aria-label="Reading passage" className="relative overflow-hidden rounded-[1.75rem] bg-[#fffaf0] ring-1 ring-sun-300/70">
      <div className="absolute inset-y-0 left-0 w-3 bg-sun-300/80" aria-hidden="true" />
      <div className="px-5 py-5 pl-8 sm:px-8 sm:pl-10 sm:py-7">
        <div className="mb-1 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-ink-soft ring-1 ring-sun-300">
            <Sparkle className="h-3 w-3" /> Reading
          </span>
        </div>
        <h3 className="font-serif text-3xl font-bold">{p.title}</h3>
        <p className="mb-4 font-serif text-lg italic text-ink-soft">{p.intro}</p>
        <div className="space-y-2.5">
          {p.lines.map((l, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${SPEAKER[l.who] ?? "bg-lav-100 text-lav-700"}`} aria-hidden="true">{l.who[0]}</span>
              <p className="font-serif text-[1.15rem] leading-[1.75] sm:text-[1.25rem]">
                <b className="font-sans text-[0.95rem] font-bold text-lav-700">{l.who}: </b>
                {l.text}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-ink-soft">{p.source}</p>
      </div>
    </section>
  );
}

function StatusChip({ sub, value }: { sub: Sub; value: unknown }) {
  const { done, total } = itemProgress(sub, value);
  const st = subStatus(sub, value);
  const cls = st === "done" ? "bg-aqua-100 text-aqua-700" : st === "some" ? "bg-sun-100 text-ink" : "bg-lav-100 text-lav-700";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${cls}`} role="status">
      {st === "done" && <Check size={14} strokeWidth={3} />}
      {st === "done" ? "Answered" : st === "some" ? `${done} of ${total} answered` : "Not answered yet"}
    </span>
  );
}

export function ExamView({
  name, answers, page, setPage, setAnswer, onSubmit, muted, setMuted,
}: {
  name: string;
  answers: Answers;
  page: number;
  setPage: (n: number) => void;
  setAnswer: (id: string, v: unknown) => void;
  onSubmit: () => void;
  muted: boolean;
  setMuted: (m: boolean) => void;
}) {
  const q = QUESTIONS[page];
  const statuses = useMemo(() => ALL_SUBS.map((s) => subStatus(s, answers[s.id])), [answers]);
  const doneCount = statuses.filter((s) => s === "done").length;
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [page]);
  const last = page === QUESTIONS.length - 1;

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* sticky progress + navigator */}
      <div className="no-print sticky top-0 z-20 -mx-3 mb-4 border-b border-lav-100 bg-cream/95 px-3 pb-2.5 pt-2.5 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <BookMark size={34} />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <p className="truncate text-sm font-bold">English Exam · Grade 3 <span className="hidden font-medium text-ink-soft sm:inline">· {name}</span></p>
              <p className="shrink-0 text-xs font-bold text-lav-700">{doneCount} of 14 parts answered</p>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-lav-100" role="progressbar" aria-valuemin={0} aria-valuemax={14} aria-valuenow={doneCount} aria-label="Parts answered">
              <div className="h-full rounded-full bg-aqua-500 transition-all duration-500" style={{ width: `${(doneCount / 14) * 100}%` }} />
            </div>
          </div>
          <button type="button" onClick={() => setMuted(!muted)} aria-label={muted ? "Unmute sounds" : "Mute sounds"} title={muted ? "Unmute sounds" : "Mute sounds"} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-lav-600 ring-1 ring-lav-200 transition hover:bg-lav-50 active:scale-90">
            {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
          </button>
        </div>
        <nav aria-label="Questions" className="mx-auto mt-2.5 grid max-w-3xl grid-cols-7 gap-1.5">
          {QUESTIONS.map((qq, i) => {
            const a = statuses[i * 2];
            const b = statuses[i * 2 + 1];
            const cur = i === page;
            const dot = (s: string) => (s === "done" ? "bg-aqua-500" : s === "some" ? "bg-sun-400" : cur ? "bg-white/50" : "bg-lav-200");
            const word = (s: string) => (s === "done" ? "answered" : s === "some" ? "partly answered" : "not answered");
            return (
              <button
                key={qq.n}
                type="button"
                onClick={() => setPage(i)}
                aria-current={cur ? "step" : undefined}
                aria-label={`Question ${qq.n}: Part A ${word(a)}, Part B ${word(b)}`}
                className={`flex flex-col items-center gap-1 rounded-2xl py-1.5 text-base font-bold transition active:scale-95 ${cur ? "bg-lav-500 text-white shadow" : "bg-white text-ink ring-1 ring-lav-200 hover:bg-lav-50"}`}
              >
                <span>{qq.n}</span>
                <span className="flex gap-1" aria-hidden="true">
                  <i className={`h-2 w-2 rounded-full ${dot(a)}`} />
                  <i className={`h-2 w-2 rounded-full ${dot(b)}`} />
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <article key={q.n} className="animate-rise">
        <header className="mb-4 flex items-center gap-3">
          <span className={`grid h-14 w-14 place-items-center rounded-2xl font-serif text-3xl font-bold shadow-sm ${BADGE[page]}`}>{q.n}</span>
          <div>
            <h1 className="font-serif text-3xl font-bold leading-none">Question {q.n}</h1>
            <p className="mt-1 text-sm text-ink-soft">Part A and Part B · {q.n} of 7</p>
          </div>
        </header>

        {q.passage && <div className="mb-5"><Passage q={q} /></div>}

        <div className="space-y-5">
          {q.subs.map((s) => (
            <section key={s.id} aria-labelledby={`h-${s.id}`} className="rounded-[1.75rem] bg-white p-4 shadow-[0_8px_30px_-14px_rgba(85,70,163,.25)] ring-1 ring-lav-100 sm:p-6">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h2 id={`h-${s.id}`} className="flex items-center gap-2 text-xl font-bold">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-lav-100 font-serif text-lg text-lav-700">{s.part}</span>
                  Question {s.q} · Part {s.part}
                </h2>
                <StatusChip sub={s} value={answers[s.id]} />
              </div>
              <p className="mb-4 rounded-2xl bg-lav-50 px-4 py-2.5 text-[1.02rem] font-medium">{s.instruction}</p>
              <SubControl sub={s} value={answers[s.id]} onChange={(v) => setAnswer(s.id, v)} />
            </section>
          ))}
        </div>

        {last && <Checklist statuses={statuses} setPage={setPage} />}

        <div className="no-print mt-6 flex items-center justify-between gap-3">
          <button type="button" onClick={() => setPage(page - 1)} disabled={page === 0} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-bold text-lav-700 ring-2 ring-lav-200 transition hover:bg-lav-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40">
            <ArrowLeft size={18} /> Previous
          </button>
          {last ? (
            <button type="button" onClick={onSubmit} className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-blush-500 px-5 py-3 text-base font-bold text-white sm:px-7 sm:py-3.5 sm:text-lg shadow-[0_8px_18px_-8px_rgba(207,74,119,.8)] transition hover:-translate-y-0.5 hover:bg-blush-600 active:scale-95">
              <Send size={19} /> Submit Exam
            </button>
          ) : (
            <button type="button" onClick={() => setPage(page + 1)} className="inline-flex items-center gap-2 rounded-full bg-lav-500 px-6 py-3 font-bold text-white shadow transition hover:bg-lav-600 active:scale-95">
              Next <ArrowRight size={18} />
            </button>
          )}
        </div>
      </article>
    </div>
  );
}

function Checklist({ statuses, setPage }: { statuses: string[]; setPage: (n: number) => void }): ReactNode {
  return (
    <section className="mt-5 rounded-[1.75rem] bg-lav-50 p-4 ring-1 ring-lav-100 sm:p-6" aria-label="Answer checklist">
      <h2 className="font-serif text-xl font-bold">Your checklist</h2>
      <p className="mb-3 text-sm text-ink-soft">Tap a part to go back to it. You can still change your answers.</p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ALL_SUBS.map((s, i) => {
          const st = statuses[i];
          return (
            <li key={s.id}>
              <button type="button" onClick={() => setPage(s.q - 1)} className="flex w-full items-center gap-2 rounded-xl bg-white px-3 py-2 text-left text-sm font-semibold ring-1 ring-lav-200 transition hover:bg-lav-100">
                <span className={`h-3 w-3 shrink-0 rounded-full ${st === "done" ? "bg-aqua-500" : st === "some" ? "bg-sun-400" : "border-2 border-lav-300 bg-white"}`} aria-hidden="true" />
                <span className="flex min-w-0 flex-1 flex-col leading-tight"><span className="whitespace-nowrap">Q{s.q} · Part {s.part}</span>
                <span className="text-xs font-bold" style={{ color: st === "done" ? "#12706a" : "#5f5a86" }}>{st === "done" ? "Answered" : st === "some" ? "Partly" : "Empty"}</span></span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

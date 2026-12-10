import { useEffect, useMemo, useState } from "react";
import { QUESTIONS, TEST_META } from "../data/testC";
import { questionCompletion, type QCompletion } from "../lib/grading";
import type { Answers, Question, Sub } from "../lib/types";
import {
  IconArrowLeft, IconArrowRight, IconBook, IconCheck, IconClipboard,
  IconMapPin, IconVolume, IconVolumeOff,
} from "./Icons";

/* ─────────────────────────────────────────────────────────────────── */

type Props = {
  name: string;
  answers: Answers;
  muted: boolean;
  onToggleMute: () => void;
  onChange: (subId: string, value: unknown) => void;
  onSubmit: () => void;
  onTeacher: () => void;
};

/* ── Small pieces ────────────────────────────────────────────────── */

function ChoiceButton({
  letter, label, selected, onClick,
}: { letter: string; label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      dir="ltr"
      className={`group flex w-full items-center gap-3 rounded-xl border-[1.5px] px-4 py-3 text-left transition-all duration-150 ${
        selected
          ? "anim-pop border-primary bg-lilac-soft shadow-[0_6px_16px_-10px_rgba(115,86,156,0.6)]"
          : "border-line bg-surface hover:-translate-y-0.5 hover:border-lilac hover:bg-canvas2"
      }`}
    >
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg font-en-display text-sm font-extrabold transition-colors ${
          selected ? "bg-primary text-white" : "bg-canvas2 text-inksoft group-hover:bg-lilac-soft group-hover:text-primary"
        }`}
      >
        {letter}
      </span>
      <span className="flex-1 font-en text-[15px] font-bold text-ink">{label}</span>
      {selected && <IconCheck size={18} className="shrink-0 text-primary" />}
    </button>
  );
}

function SubPrompt({ text }: { text: string }) {
  return (
    <p dir="ltr" className="text-left font-en text-[15.5px] font-bold leading-relaxed text-ink">
      {text}
    </p>
  );
}

/* ── Sub-question renderers ──────────────────────────────────────── */

function TextSubView({ sub, value, onChange }: { sub: Extract<Sub, { kind: "text" }>; value: unknown; onChange: (v: string) => void }) {
  const v = typeof value === "string" ? value : "";
  if (sub.wide) {
    return (
      <textarea
        dir="ltr"
        rows={2}
        value={v}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Write your answer here…"
        className="input-en w-full resize-none"
        spellCheck={false}
        autoComplete="off"
      />
    );
  }
  return (
    <input
      dir="ltr"
      value={v}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Write here…"
      className="input-en w-full max-w-xs"
      spellCheck={false}
      autoComplete="off"
    />
  );
}

function McqSubView({ sub, value, onChange }: { sub: Extract<Sub, { kind: "mcq" }>; value: unknown; onChange: (v: number) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {sub.choices.map((c, i) => (
        <ChoiceButton
          key={i}
          letter={String.fromCharCode(65 + i)}
          label={c}
          selected={value === i}
          onClick={() => onChange(i)}
        />
      ))}
    </div>
  );
}

function TfSubView({ value, onChange }: { value: unknown; onChange: (v: string) => void }) {
  const opts = [
    { v: "true", label: "True · صح", tone: "teal" },
    { v: "false", label: "False · خطأ", tone: "blush" },
  ];
  return (
    <div className="flex flex-wrap gap-2.5" dir="ltr">
      {opts.map((o) => {
        const sel = value === o.v;
        return (
          <button
            key={o.v}
            onClick={() => onChange(o.v)}
            className={`flex items-center gap-2 rounded-xl border-[1.5px] px-5 py-2.5 font-en text-[15px] font-extrabold transition-all duration-150 ${
              sel
                ? o.tone === "teal"
                  ? "anim-pop border-teal bg-teal-soft text-teal-deep"
                  : "anim-pop border-blush bg-blush-soft text-[#a4567c]"
                : "border-line bg-surface text-inksoft hover:-translate-y-0.5 hover:border-lilac"
            }`}
          >
            {sel ? <IconCheck size={16} /> : <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-current opacity-40" />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function SelectSubView({ sub, value, onChange }: { sub: Extract<Sub, { kind: "select" }>; value: unknown; onChange: (v: string[]) => void }) {
  const chosen = new Set(Array.isArray(value) ? (value as string[]) : []);
  const toggle = (word: string) => {
    const next = new Set(chosen);
    if (next.has(word)) next.delete(word);
    else next.add(word);
    onChange([...next]);
  };
  return (
    <div className="flex flex-wrap gap-2.5" dir="ltr">
      {sub.options.map((o) => {
        const sel = chosen.has(o.word);
        return (
          <button
            key={o.word}
            onClick={() => toggle(o.word)}
            className={`flex items-center gap-2 rounded-full border-[1.5px] px-5 py-2.5 font-en text-[15px] font-extrabold transition-all duration-150 ${
              sel
                ? "anim-pop border-primary bg-primary text-white shadow-[0_8px_16px_-10px_rgba(115,86,156,0.8)]"
                : "border-line bg-surface text-ink hover:-translate-y-0.5 hover:border-lilac hover:bg-canvas2"
            }`}
          >
            <span className={`grid h-4.5 w-4.5 place-items-center rounded-full border-[1.5px] ${sel ? "border-white/70 bg-white/20" : "border-line"}`}>
              {sel && <IconCheck size={11} />}
            </span>
            {o.word}
          </button>
        );
      })}
    </div>
  );
}

/* ── Vocabulary grid (Q1: one main question, 12 branches) ────────── */

function VocabGrid({ q, answers, onChange }: { q: Question; answers: Answers; onChange: Props["onChange"] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {q.subs.map((sub, i) => {
        const v = typeof answers[sub.id] === "string" ? (answers[sub.id] as string) : "";
        return (
          <div
            key={sub.id}
            className={`flex items-center gap-3 rounded-xl border-[1.5px] p-3 transition-colors ${
              v.trim() ? "border-teal bg-teal-soft/60" : "border-line bg-surface"
            }`}
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-canvas2 font-en-display text-sm font-extrabold text-primary">
              {i + 1}
            </span>
            <span className="min-w-0 flex-1 truncate text-[15px] font-extrabold text-ink" dir="rtl">
              {sub.label}
            </span>
            <input
              dir="ltr"
              value={v}
              onChange={(e) => onChange(sub.id, e.target.value)}
              placeholder="in English…"
              className="input-en w-36 sm:w-40"
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        );
      })}
    </div>
  );
}

/* ── Dialogue with inline selects ────────────────────────────────── */

function DialogueView({ q, answers, onChange }: { q: Question; answers: Answers; onChange: Props["onChange"] }) {
  if (!q.dialogue) return null;
  const byId = new Map(q.subs.map((s) => [s.id, s]));
  return (
    <div dir="ltr" className="space-y-4 rounded-2xl bg-canvas2 p-4 sm:p-5">
      {q.dialogue.lines.map((line, i) => {
        const mine = line.speaker === "Lina";
        return (
          <div key={i} className={`flex items-end gap-2.5 ${mine ? "" : "flex-row-reverse"}`}>
            <span
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-en-display text-xs font-extrabold text-white ${
                mine ? "bg-blush" : "bg-teal"
              }`}
            >
              {line.speaker.slice(0, 2)}
            </span>
            <div
              className={`max-w-[85%] rounded-2xl border-[1.5px] px-4 py-3 font-en text-[15px] font-bold leading-relaxed text-ink sm:text-[15.5px] ${
                mine ? "rounded-bl-md border-blush bg-blush-soft/70" : "rounded-br-md border-teal bg-surface"
              }`}
            >
              {line.parts.map((part, j) => {
                if (typeof part === "string") return <span key={j}>{part}</span>;
                const sub = byId.get(part.blank);
                if (!sub || sub.kind !== "mcq") return null;
                const val = answers[sub.id];
                return (
                  <select
                    key={j}
                    dir="ltr"
                    value={typeof val === "number" ? val : -1}
                    onChange={(e) => onChange(sub.id, Number(e.target.value))}
                    className={`mx-1 inline-block cursor-pointer rounded-lg border-[1.5px] px-2 py-1 font-en text-[14px] font-extrabold outline-none transition-colors focus:border-primary ${
                      typeof val === "number" ? "border-primary bg-lilac-soft text-primary-deep" : "border-line bg-surface text-inksoft"
                    }`}
                  >
                    <option value={-1} disabled>
                      ………
                    </option>
                    {sub.choices.map((c, ci) => (
                      <option key={ci} value={ci}>
                        {c}
                      </option>
                    ))}
                  </select>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── Generic sub block ───────────────────────────────────────────── */

function SubBlock({
  q, sub, index, value, onChange,
}: { q: Question; sub: Sub; index: number; value: unknown; onChange: Props["onChange"] }) {
  const letters = "abcdefgh";
  return (
    <div className="space-y-2.5">
      <div className="flex items-start gap-2">
        <span className="mt-0.5 grid h-6.5 w-6.5 shrink-0 place-items-center rounded-md bg-sun-soft font-en-display text-[13px] font-extrabold text-sun-deep" dir="ltr">
          {letters[index]}
        </span>
        <div className="flex-1 space-y-2.5">
          {sub.kind !== "select" && <SubPrompt text={sub.prompt} />}
          {sub.kind === "text" && <TextSubView sub={sub} value={value} onChange={(v) => onChange(sub.id, v)} />}
          {sub.kind === "mcq" && (
            <>
              {q.id === "q8" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-lilac-soft px-3 py-1 text-xs font-extrabold text-primary">
                  <IconMapPin size={13} />
                  {/Syria/.test(sub.prompt) ? "سوريا · Syria" : "بريطانيا · Britain"}
                </span>
              )}
              <McqSubView sub={sub} value={value} onChange={(v) => onChange(sub.id, v)} />
            </>
          )}
          {sub.kind === "tf" && <TfSubView value={value} onChange={(v) => onChange(sub.id, v)} />}
          {sub.kind === "select" && (
            <>
              <SubPrompt text={sub.prompt} />
              <SelectSubView sub={sub} value={value} onChange={(v) => onChange(sub.id, v)} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Navigator chip ──────────────────────────────────────────────── */

function NavChip({
  n, state, active, onClick,
}: { n: number; state: QCompletion; active: boolean; onClick: () => void }) {
  const bg =
    state === "all" ? "bg-teal text-white" : state === "some" ? "bg-sun text-ink" : "bg-surface text-inksoft";
  return (
    <button
      onClick={onClick}
      aria-label={`السؤال ${n}`}
      className={`grid h-9 w-9 place-items-center rounded-xl border-[1.5px] font-en-display text-sm font-extrabold transition-all duration-150 hover:-translate-y-0.5 ${bg} ${
        active ? "border-primary ring-2 ring-primary/30" : "border-line"
      }`}
    >
      {n}
    </button>
  );
}

/* ═══ Main component ═════════════════════════════════════════════ */

export default function QuizScreen({ name, answers, muted, onToggleMute, onChange, onSubmit, onTeacher }: Props) {
  const [idx, setIdx] = useState(0);
  const q = QUESTIONS[idx];

  const completions = useMemo(
    () => QUESTIONS.map((question) => questionCompletion(question, answers)),
    [answers],
  );
  const answeredCount = completions.filter((c) => c === "all").length;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [idx]);

  const isVocab = q.id === "q1";

  return (
    <div className="min-h-dvh flex flex-col">
      {/* ── Header ── */}
      <header className="no-print sticky top-0 z-20 border-b border-line bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-white">
              <IconBook size={20} />
            </span>
            <div className="min-w-0">
              <div className="truncate font-display text-[15px] font-extrabold leading-tight text-ink">
                {TEST_META.titleAr} · النموذج {TEST_META.model}
              </div>
              <div className="truncate text-[11.5px] font-bold text-inksoft">
                الطالبة: <span className="text-primary">{name}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 sm:flex">
              <span className="text-xs font-extrabold text-inksoft">أجبتِ على</span>
              <span className="font-en-display text-sm font-extrabold text-primary" dir="ltr">
                {answeredCount}/{QUESTIONS.length}
              </span>
            </div>
            <button
              onClick={onToggleMute}
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-inksoft transition-all hover:border-lilac hover:text-primary"
            >
              {muted ? <IconVolumeOff size={19} /> : <IconVolume size={19} />}
            </button>
          </div>
        </div>
        {/* progress bar */}
        <div className="h-1.5 w-full bg-line/60">
          <div
            className="h-full rounded-l-full bg-teal transition-all duration-500"
            style={{ width: `${(answeredCount / QUESTIONS.length) * 100}%` }}
          />
        </div>
      </header>

      {/* ── Body ── */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-36 pt-6">
        <div className="lg:grid lg:grid-cols-[230px_1fr] lg:items-start lg:gap-6">
          {/* side nav (desktop) */}
          <aside className="no-print sticky top-24 hidden lg:block">
            <div className="card p-4">
              <div className="mb-3 text-sm font-extrabold text-ink">أسئلة الاختبار</div>
              <div className="grid grid-cols-5 gap-2">
                {QUESTIONS.map((qq, i) => (
                  <NavChip key={qq.id} n={qq.number} state={completions[i]} active={i === idx} onClick={() => setIdx(i)} />
                ))}
              </div>
              <div className="mt-4 space-y-2 border-t border-dashed border-line pt-3 text-[11.5px] font-bold text-inksoft">
                <div className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-md bg-teal" /> سؤال مكتمل الإجابة</div>
                <div className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-md bg-sun" /> إجابة جزئية</div>
                <div className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-md border border-line bg-surface" /> لم يُجاب بعد</div>
              </div>
              <div className="mt-4 rounded-xl bg-canvas2 p-3 text-[11.5px] font-bold leading-relaxed text-inksoft">
                تُحفظ إجاباتك تلقائياً على هذا الجهاز — يمكنك المغادرة والعودة متى شئت.
              </div>
            </div>
          </aside>

          <div>
            {/* mobile nav */}
            <div className="no-print mb-4 flex gap-2 overflow-x-auto pb-1 lg:hidden">
              {QUESTIONS.map((qq, i) => (
                <NavChip key={qq.id} n={qq.number} state={completions[i]} active={i === idx} onClick={() => setIdx(i)} />
              ))}
            </div>

            {/* ── Question card ── */}
            <section key={q.id} className="card anim-rise overflow-hidden">
              <div className="flex flex-wrap items-center gap-3 border-b border-line bg-canvas2/70 px-5 py-4 sm:px-7">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary font-en-display text-lg font-extrabold text-white shadow-[0_8px_16px_-8px_rgba(115,86,156,0.8)]">
                  {q.number}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg font-extrabold leading-tight text-ink sm:text-xl">{q.titleAr}</h2>
                  <div className="font-en-display text-[13px] font-bold text-inksoft" dir="ltr" style={{ textAlign: "left" }}>
                    {q.titleEn}
                  </div>
                </div>
                <span className="rounded-full bg-sun-soft px-3.5 py-1.5 text-[13px] font-extrabold text-sun-deep">
                  {q.points} علامات
                </span>
              </div>

              <div className="space-y-6 px-5 py-6 sm:px-7">
                <div className="rounded-xl border border-dashed border-lilac bg-lilac-soft/50 px-4 py-3">
                  <p className="text-[14.5px] font-extrabold leading-relaxed text-ink">{q.instructionAr}</p>
                  <p dir="ltr" className="mt-1 text-left font-en text-[13.5px] font-bold italic text-inksoft">
                    {q.instructionEn}
                  </p>
                </div>

                {q.passage && (
                  <div dir="ltr" className="rounded-2xl border-[1.5px] border-teal bg-teal-soft/50 p-5">
                    <div className="mb-3 flex items-center gap-2 font-en-display text-[15px] font-extrabold text-teal-deep">
                      <IconBook size={18} />
                      {q.passage.title}
                    </div>
                    {q.passage.paragraphs.map((p, i) => (
                      <p key={i} className="font-en text-[15.5px] font-semibold leading-[1.9] text-ink [&:not(:first-of-type)]:mt-3">
                        {p}
                      </p>
                    ))}
                  </div>
                )}

                {q.dialogue && <DialogueView q={q} answers={answers} onChange={onChange} />}

                {isVocab ? (
                  <VocabGrid q={q} answers={answers} onChange={onChange} />
                ) : q.dialogue ? (
                  /* dialogue blanks are rendered inline inside the chat bubbles */
                  null
                ) : (
                  <div className="space-y-6">
                    {q.subs.map((sub, i) => (
                      <div key={sub.id}>
                        {i > 0 && <div className="mb-6 border-t border-dashed border-line" />}
                        <SubBlock q={q} sub={sub} index={i} value={answers[sub.id] ?? null} onChange={onChange} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* ── Footer nav ── */}
      <footer className="no-print fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIdx((v) => Math.min(QUESTIONS.length - 1, v + 1))}
              disabled={idx === QUESTIONS.length - 1}
              className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-extrabold text-white transition-all hover:bg-primary-deep disabled:cursor-not-allowed disabled:opacity-35"
            >
              التالي
              <IconArrowLeft size={16} />
            </button>
            <button
              onClick={() => setIdx((v) => Math.max(0, v - 1))}
              disabled={idx === 0}
              className="flex items-center gap-1.5 rounded-xl border-[1.5px] border-line bg-surface px-4 py-2.5 text-sm font-extrabold text-ink transition-all hover:border-lilac hover:bg-canvas2 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <IconArrowRight size={16} />
              السابق
            </button>
          </div>

          <button
            onClick={onSubmit}
            className="flex items-center gap-2.5 rounded-xl bg-teal px-5 py-2.5 text-[15px] font-extrabold text-white shadow-[0_12px_24px_-12px_rgba(71,147,138,0.9)] transition-all hover:-translate-y-0.5 hover:bg-teal-deep sm:px-7"
          >
            <IconClipboard size={19} />
            تسليم الاختبار
          </button>
        </div>
        <div className="mx-auto max-w-5xl px-4 pb-2 text-center lg:text-right">
          <button onClick={onTeacher} className="text-[11px] font-bold text-inksoft/70 underline decoration-line underline-offset-2 hover:text-primary">
            منطقة المعلم
          </button>
        </div>
      </footer>
    </div>
  );
}

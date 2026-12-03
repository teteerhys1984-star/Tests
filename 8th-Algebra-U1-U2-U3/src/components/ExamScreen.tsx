import { useEffect, useMemo, useRef, useState } from "react";
import { ALL_ITEMS, QUESTIONS, type Item } from "../data/exam";
import {
  type AnswerValue,
  type Answers,
  countAnswered,
  isAnswered,
  isComplete,
} from "../lib/grade";
import { Math as Tex, Rich } from "./Math";
import { MathKeyboard } from "./MathKeyboard";
import { ClockIcon, KeyboardIcon, SoundIcon } from "./icons";

interface Props {
  name: string;
  answers: Answers;
  startTs: number;
  muted: boolean;
  onAnswer: (id: string, v: AnswerValue) => void;
  onToggleMute: () => void;
  onSubmit: () => void;
}

const LETTERS = ["أ", "ب", "ج", "د", "هـ"];

function clock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

export function ExamScreen({
  name,
  answers,
  startTs,
  muted,
  onAnswer,
  onToggleMute,
  onSubmit,
}: Props) {
  const [idx, setIdx] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [kbOpen, setKbOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const startedRef = useRef(false);

  const question = QUESTIONS[idx];
  const answered = countAnswered(answers);
  const total = useMemo(
    () => QUESTIONS.reduce((s, q) => s + q.subparts.reduce((t, sp) => t + sp.items.length, 0), 0),
    [],
  );
  const complete = isComplete(answers);

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (startedRef.current) window.scrollTo({ top: 0, behavior: "smooth" });
    startedRef.current = true;
    setSel(null);
    setKbOpen(false);
    setActiveId(null);
  }, [idx]);

  const focusField = (id: string) => {
    setActiveId(id);
    setKbOpen(true);
    window.setTimeout(() => {
      const el = inputRefs.current[id];
      if (!el) return;
      try {
        el.focus({ preventScroll: true });
        const len = el.value.length;
        el.setSelectionRange(len, len);
      } catch {
        /* ignore */
      }
      // keep the active field clear of the keyboard dock on small screens
      const dock = document.querySelector<HTMLElement>(
        '[aria-label="لوحة المفاتيح الرياضية"]',
      );
      const dockTop = dock ? dock.getBoundingClientRect().top : window.innerHeight;
      const rect = el.getBoundingClientRect();
      const delta = rect.bottom + 16 - dockTop;
      if (delta > 0) {
        window.scrollBy({ top: delta, behavior: "smooth" });
      } else if (rect.top < 96) {
        window.scrollBy({ top: rect.top - 96, behavior: "smooth" });
      } else {
        el.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    }, 260);
  };

  const insert = (text: string) => {
    if (!activeId) return;
    const el = inputRefs.current[activeId];
    const cur = typeof answers[activeId] === "string" ? (answers[activeId] as string) : "";
    const start = el ? el.selectionStart ?? cur.length : cur.length;
    const end = el ? el.selectionEnd ?? cur.length : cur.length;
    const next = cur.slice(0, start) + text + cur.slice(end);
    onAnswer(activeId, next);
    window.requestAnimationFrame(() => {
      const e = inputRefs.current[activeId];
      if (e) {
        e.focus();
        const p = start + text.length;
        e.setSelectionRange(p, p);
      }
    });
  };

  const backspace = () => {
    if (!activeId) return;
    const el = inputRefs.current[activeId];
    const cur = typeof answers[activeId] === "string" ? (answers[activeId] as string) : "";
    const end = el ? el.selectionEnd ?? cur.length : cur.length;
    const start = el ? el.selectionStart ?? cur.length : end;
    const from = start === end ? Math.max(0, end - 1) : start;
    const next = cur.slice(0, from) + cur.slice(end);
    onAnswer(activeId, next);
    window.requestAnimationFrame(() => {
      const e = inputRefs.current[activeId];
      if (e) {
        e.focus();
        e.setSelectionRange(from, from);
      }
    });
  };

  const clearField = () => {
    if (!activeId) return;
    onAnswer(activeId, "");
    window.requestAnimationFrame(() => inputRefs.current[activeId]?.focus());
  };

  const activeItem = activeId ? ALL_ITEMS.find((i) => i.id === activeId) : undefined;
  const activeLabel = activeItem
    ? `السؤال ${question.id} — ${activeItem.placeholder ?? activeItem.label ?? "حقل الإجابة"}`
    : "لم يتم اختيار حقل";

  const questionDone = (qi: number) =>
    QUESTIONS[qi].subparts.every((sp) => sp.items.every((it) => isAnswered(it, answers)));

  const questionPoints = (qi: number) =>
    QUESTIONS[qi].subparts.reduce((s, sp) => s + sp.items.reduce((t, it) => t + it.points, 0), 0);

  /* ------------------------------------------------------------- renderers */

  const setInput = (item: Item, value: string) => onAnswer(item.id, value);

  const renderInput = (item: Item) => (
    <div className="mt-3">
      {item.label && (
        <p className="mb-2 text-[13px] font-semibold leading-6 text-paperink">
          <Rich text={item.label} />
        </p>
      )}
      {item.tex && (
        <div className="rounded-lg border border-paperink/15 bg-white/70 px-3 py-2">
          <Tex tex={item.tex} display />
        </div>
      )}
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <input
          ref={(el) => {
            inputRefs.current[item.id] = el;
          }}
          dir="ltr"
          inputMode={kbOpen ? "none" : "text"}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          value={(answers[item.id] as string) ?? ""}
          onChange={(e) => setInput(item, e.target.value)}
          onFocus={() => focusField(item.id)}
          placeholder={item.placeholder ?? "الإجابة"}
          aria-label={item.label ?? item.placeholder ?? "حقل الإجابة"}
          className="h-13 min-w-0 flex-1 rounded-lg border-2 border-paperink/25 bg-white px-3 text-center font-mono text-lg font-medium text-paperink outline-none transition-colors focus:border-[#1f7a5a] sm:flex-none sm:w-48"
        />
        <button
          type="button"
          onClick={() => focusField(item.id)}
          className="flex h-13 items-center gap-2 rounded-lg border border-paperink/25 bg-paperink px-4 text-[13px] font-semibold text-paper transition-colors hover:bg-[#1f7a5a]"
        >
          <KeyboardIcon className="h-4 w-4" />
          لوحة المفاتيح
        </button>
      </div>
    </div>
  );

  const renderMc = (item: Item) => {
    const sel = answers[item.id] as string;
    return (
      <div className="mt-3">
        {item.tex && (
          <div className="mb-3 rounded-lg border border-paperink/15 bg-white/70 px-3 py-2">
            <Tex tex={item.tex} display />
          </div>
        )}
        <div className="grid gap-2">
          {(item.options ?? []).map((o, i) => {
            const on = sel === o.id;
            return (
              <button
                key={o.id}
                type="button"
                aria-pressed={on}
                onClick={() => onAnswer(item.id, o.id)}
                className={`flex min-h-[54px] w-full items-center gap-3 rounded-lg border-2 px-3 py-2.5 text-right transition-colors ${
                  on
                    ? "border-[#1f7a5a] bg-[#d9efe3]"
                    : "border-paperink/20 bg-white/70 active:border-paperink/45"
                }`}
              >
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[12px] font-bold ${
                    on ? "bg-[#1f7a5a] text-white" : "border border-paperink/30 text-papermuted"
                  }`}
                  aria-hidden="true"
                >
                  {LETTERS[i]}
                </span>
                {o.tex ? (
                  <span className="flex-1 py-1 text-center">
                    <Tex tex={o.tex} />
                  </span>
                ) : (
                  <span className="flex-1 text-[14px] leading-7 text-paperink">{o.text}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderMatch = (item: Item) => {
    const rec = (answers[item.id] as Record<string, string>) ?? {};
    const left = item.left ?? [];
    const right = item.right ?? [];
    return (
      <div className="mt-3">
        <p className="mb-2 text-[12.5px] font-semibold text-papermuted">
          {sel
            ? "الآن اختر القيمة المقابلة من العمود الثاني."
            : "اضغط على عدد من العمود الأول، ثم على مقلوبه في العمود الثاني."}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <ul className="space-y-2">
            {left.map((l) => {
              const on = sel === l.id;
              const picked = rec[l.id];
              const pickedTex = right.find((r) => r.id === picked)?.tex;
              return (
                <li key={l.id} className="flex gap-1.5">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSel(on ? null : l.id)}
                    className={`flex min-h-[54px] flex-1 items-center justify-between gap-3 rounded-lg border-2 px-3 transition-colors ${
                      on
                        ? "border-[#1f7a5a] bg-[#d9efe3]"
                        : picked
                          ? "border-[#1f7a5a]/50 bg-white/80"
                          : "border-paperink/20 bg-white/70"
                    }`}
                  >
                    <span className="flex-1 py-1 text-center">
                      <Tex tex={l.tex} />
                    </span>
                    {pickedTex ? (
                      <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1f7a5a]">
                        <span aria-hidden="true">←</span>
                        <Tex tex={pickedTex} />
                      </span>
                    ) : (
                      <span className="micro text-papermuted">STEP 1</span>
                    )}
                  </button>
                  {picked && (
                    <button
                      type="button"
                      aria-label={`إلغاء ارتباط ${l.tex}`}
                      onClick={() => {
                        const next = { ...rec };
                        delete next[l.id];
                        onAnswer(item.id, next);
                        setSel(null);
                      }}
                      className="grid h-[54px] w-11 shrink-0 place-items-center rounded-lg border border-paperink/20 bg-white/70 text-papermuted"
                    >
                      ✕
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          <ul className="space-y-2">
            {right.map((r) => {
              const usedBy = left.find((l) => rec[l.id] === r.id);
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    disabled={!sel && !usedBy}
                    onClick={() => {
                      if (!sel) return;
                      const next: Record<string, string> = { ...rec };
                      for (const k of Object.keys(next)) if (next[k] === r.id) delete next[k];
                      next[sel] = r.id;
                      onAnswer(item.id, next);
                      setSel(null);
                    }}
                    className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-lg border-2 px-3 transition-colors ${
                      usedBy
                        ? "border-[#1f7a5a]/50 bg-white/80"
                        : sel
                          ? "border-dashed border-paperink/35 bg-white/70 active:border-[#1f7a5a]"
                          : "border-paperink/15 bg-white/45"
                    }`}
                  >
                    <span className="py-1 text-center flex-1">
                      <Tex tex={r.tex} />
                    </span>
                    {usedBy && (
                      <span className="text-[12px] font-semibold text-[#1f7a5a]">
                        مرتبطة
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    );
  };

  const renderOrder = (item: Item) => {
    const seq = (answers[item.id] as string[]) ?? [];
    const opts = item.options ?? [];
    const display = item.order ?? opts.map((o) => o.id);
    const placed = new Set(seq);
    return (
      <div className="mt-3">
        <div className="rounded-lg border-2 border-dashed border-paperink/30 bg-white/60 p-2.5 min-h-[68px]">
          {seq.length === 0 ? (
            <p className="py-3 text-center text-[12.5px] text-papermuted">
              اضغط على العناصر بالترتيب من الأصغر إلى الأكبر لتظهر هنا.
            </p>
          ) : (
            <ol className="flex flex-wrap gap-2">
              {seq.map((id, i) => {
                const o = opts.find((x) => x.id === id)!;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() =>
                        onAnswer(
                          item.id,
                          seq.filter((x) => x !== id),
                        )
                      }
                      aria-label={`إزالة ${i + 1}`}
                      className="flex min-h-[46px] items-center gap-2 rounded-lg border-2 border-[#1f7a5a]/60 bg-[#d9efe3] px-3"
                    >
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-[#1f7a5a] font-mono text-[11px] font-bold text-white">
                        {i + 1}
                      </span>
                      <Tex tex={o.tex ?? ""} />
                      <span aria-hidden="true" className="text-papermuted">
                        ✕
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <div className="mt-2.5 flex flex-wrap gap-2">
          {display.map((id) => {
            if (placed.has(id)) return null;
            const o = opts.find((x) => x.id === id)!;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onAnswer(item.id, [...seq, id])}
                className="flex min-h-[46px] items-center rounded-lg border-2 border-paperink/20 bg-white/75 px-4 transition-colors active:border-[#1f7a5a]"
              >
                <Tex tex={o.tex ?? ""} />
              </button>
            );
          })}
          {seq.length > 0 && (
            <button
              type="button"
              onClick={() => onAnswer(item.id, [])}
              className="min-h-[46px] rounded-lg border border-paperink/25 px-4 text-[13px] font-semibold text-papermuted"
            >
              إعادة الترتيب
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderItem = (item: Item) => {
    if (item.kind === "input") return renderInput(item);
    if (item.kind === "mc") return renderMc(item);
    if (item.kind === "match") return renderMatch(item);
    return renderOrder(item);
  };

  /* --------------------------------------------------------------- layout */

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-panel/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:px-5">
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[15px] font-semibold leading-5 text-ink">
              اختبار الجبر – الصف الثامن
            </span>
            <span className="truncate text-[12px] leading-5 text-muted">{name}</span>
          </div>

          <div className="ms-auto flex items-center gap-2">
            <div
              role="timer"
              aria-live="off"
              aria-label="الزمن المنقضي"
              className="flex h-11 items-center gap-2 rounded-lg border border-brass/40 bg-brass/10 px-3"
            >
              <ClockIcon className="h-4 w-4 text-brass/90" />
              <span dir="ltr" className="font-mono text-[17px] font-medium tabular text-brass">
                {clock(now - startTs)}
              </span>
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              aria-pressed={muted}
              aria-label={muted ? "تشغيل الأصوات" : "كتم الأصوات"}
              className="grid h-11 w-11 place-items-center rounded-lg border border-line bg-raise text-muted transition-colors hover:text-ink"
            >
              <SoundIcon muted={muted} />
            </button>
          </div>
        </div>

        <div className="h-1.5 w-full bg-raise">
          <div
            className="h-full bg-mint transition-[width] duration-300"
            style={{ width: `${(answered / total) * 100}%` }}
            aria-hidden="true"
          />
        </div>

        {/* compact numbered strip — mobile */}
        <div className="grid grid-cols-10 gap-1 px-3 py-2 md:hidden" aria-hidden="true">
          {QUESTIONS.map((q, i) => (
            <span
              key={q.id}
              className={`grid h-7 place-items-center rounded font-mono text-[11px] tabular ${
                i === idx
                  ? "bg-brass text-bench"
                  : questionDone(i)
                    ? "bg-mint text-bench"
                    : "border border-line bg-raise text-muted"
              }`}
            >
              {q.id}
            </span>
          ))}
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-4 px-3 sm:px-5">
        {/* margin-rule spine — desktop */}
        <aside className="sticky top-32 hidden h-fit w-12 shrink-0 md:block" aria-hidden="true">
          <div className="relative flex flex-col items-center gap-2.5 py-1">
            <span className="absolute inset-y-0 right-1/2 w-px translate-x-1/2 bg-line" />
            {QUESTIONS.map((q, i) => {
              const done = questionDone(i);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setIdx(i)}
                  tabIndex={-1}
                  className={`relative grid h-9 w-9 place-items-center rounded-full font-mono text-[13px] tabular transition-all ${
                    i === idx
                      ? "bg-brass font-bold text-bench"
                      : done
                        ? "bg-mint text-bench"
                        : "border border-line bg-panel text-muted"
                  }`}
                >
                  {q.id}
                </button>
              );
            })}
          </div>
        </aside>

        <main
          className="min-w-0 flex-1 py-5"
          style={{ paddingBottom: kbOpen ? "27rem" : "1.5rem" }}
        >
          <article key={question.id} className="paper plate-in overflow-hidden rounded-xl border border-black/10 shadow-[0_30px_60px_-32px_rgba(0,0,0,.95)]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-paperink/15 px-4 py-3.5 sm:px-6">
              <span className="font-mono text-[12px] font-medium tracking-widest text-papermuted">
                Q{String(question.id).padStart(2, "0")}
              </span>
              <h2 className="text-[16px] font-semibold text-paperink">{question.tag}</h2>
              <span className="ms-auto rounded-full bg-paperink/10 px-2.5 py-1 text-[11.5px] font-semibold text-papermuted">
                {questionPoints(idx)} نقاط
              </span>
            </div>

            <div className="px-4 py-4 sm:px-6">
              <p className="text-[11.5px] font-semibold leading-5 text-papermuted">
                {question.ref.unit} — {question.ref.lesson} · {question.ref.pages}
              </p>

              {question.stem && (
                <p className="mt-3 text-[15px] leading-8 text-paperink/95">
                  <Rich text={question.stem} />
                </p>
              )}

              <div className="mt-4 space-y-4">
                {question.subparts.map((sp) => (
                  <section
                    key={sp.id}
                    className="rounded-lg border border-paperink/12 bg-white/45 p-3 sm:p-4"
                  >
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
                    {sp.items.map((it) => (
                      <div key={it.id}>{renderItem(it)}</div>
                    ))}
                  </section>
                ))}
              </div>
            </div>
          </article>

          <nav className="mt-4 flex items-center gap-2" aria-label="التنقل بين الأسئلة">
            <button
              type="button"
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              className="h-12 flex-1 rounded-lg border border-line bg-raise text-sm font-semibold text-ink transition-colors disabled:opacity-40"
            >
              السابق ←
            </button>
            <span className="w-24 shrink-0 text-center text-[13px] text-muted">
              <span dir="ltr" className="font-mono tabular text-ink">
                {question.id} / 10
              </span>
            </span>
            <button
              type="button"
              onClick={() => setIdx((i) => Math.min(QUESTIONS.length - 1, i + 1))}
              disabled={idx === QUESTIONS.length - 1}
              className="h-12 flex-1 rounded-lg border border-line bg-raise text-sm font-semibold text-ink transition-colors disabled:opacity-40"
            >
              → التالي
            </button>
          </nav>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-4 text-[12.5px] text-muted">
            <span className="font-semibold text-ink">المهندس سومر شاهين</span>
            <div className="flex items-center gap-3">
              <a
                href="tel:0930215022"
                dir="ltr"
                className="font-mono tabular underline decoration-line underline-offset-4 hover:text-mint"
              >
                0930215022
              </a>
              <a
                href="https://wa.me/963930215022"
                target="_blank"
                rel="noreferrer"
                aria-label="التواصل عبر واتساب"
                className="grid h-9 w-9 place-items-center rounded-full bg-[#1f7a5a] text-white"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 21.785h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </a>
            </div>
          </div>
        </main>
      </div>

      <div className="sticky bottom-0 z-30 border-t border-line bg-panel/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-3 py-3 sm:px-5">
          <p className="flex-1 text-[13px] leading-6 text-muted">
            أجبت{" "}
            <span dir="ltr" className="font-mono font-medium tabular text-mint">
              {answered} / {total}
            </span>
            <span className="hidden sm:inline"> — يُسمح بالتسليم بعد إكمال جميع البنود</span>
          </p>
          <button
            type="button"
            onClick={onSubmit}
            disabled={!complete}
            className={`h-13 min-w-[180px] flex-1 rounded-lg px-6 text-[15px] font-bold transition-all sm:flex-none ${
              complete
                ? "bg-mint text-bench active:scale-[.99]"
                : "cursor-not-allowed bg-raise text-muted"
            }`}
          >
            تسليم الاختبار
          </button>
        </div>
      </div>

      <MathKeyboard
        open={kbOpen}
        targetLabel={activeLabel}
        onClose={() => setKbOpen(false)}
        onInsert={insert}
        onDelete={backspace}
        onClear={clearField}
      />
    </div>
  );
}

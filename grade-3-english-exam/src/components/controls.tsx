import { useState, type ReactNode } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { LETTERS, type FillSub, type MatchSub, type McqSub, type OrderSub, type RewriteSub, type Sub, type TfSub, type WordBankSub } from "../data/exam";
import { ClockFace, Stars } from "./art";
import { Timetable } from "./Timetable";

type P<S extends Sub> = { sub: S; value: unknown; onChange: (v: unknown) => void };

function ItemRow({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex gap-3 rounded-2xl bg-white/70 p-3 sm:p-4 ring-1 ring-lav-100">
      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-lav-100 text-sm font-bold text-lav-700">{n}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </li>
  );
}

/* ---------------------------------------------------------------- word bank */
function WordBank({ sub, value, onChange }: P<WordBankSub>) {
  const vals: (string | null)[] = sub.items.map((_, i) => ((value as (string | null)[] | undefined)?.[i]) ?? null);
  const [active, setActive] = useState<number | null>(null);

  const assign = (i: number, word: string | null) => {
    const next = [...vals];
    if (word) next.forEach((w, k) => { if (w === word) next[k] = null; });
    next[i] = word;
    onChange(next);
  };
  const pick = (word: string) => {
    let target = active;
    if (target === null) target = vals.findIndex((v) => !v);
    if (target === null || target < 0) return;
    assign(target, word);
    const nextEmpty = vals.map((v, k) => (k === target ? word : v)).findIndex((v) => !v);
    setActive(nextEmpty >= 0 ? nextEmpty : null);
  };

  return (
    <div>
      <div className="rounded-2xl bg-sun-100/70 p-3 ring-1 ring-sun-300/60">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-soft">Word bank</p>
        <div className="flex flex-wrap gap-2">
          {sub.bank.map((w) => {
            const used = vals.includes(w);
            return (
              <button
                key={w}
                type="button"
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/plain", w)}
                onClick={() => pick(w)}
                aria-pressed={used}
                className={`rounded-full px-4 py-2 text-base font-semibold shadow-sm transition active:scale-95 ${used ? "bg-white/60 text-ink-soft ring-1 ring-sun-300" : "bg-white text-ink ring-1 ring-sun-400 hover:-translate-y-0.5"}`}
              >
                {w}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-ink-soft">Tap a space, then tap a word. You can also drag a word into a space.</p>
      </div>
      <ol className="mt-3 space-y-2">
        {sub.items.map((it, i) => (
          <ItemRow key={i} n={i + 1}>
            {sub.stars && it.stars !== undefined && (
              <div className="mb-1 rounded-lg bg-lav-50 px-2 py-1 inline-flex"><Stars count={it.stars} /></div>
            )}
            <p className="text-lg leading-[2.7rem]">
              <span>{it.before}</span>{" "}
              <button
                type="button"
                onClick={() => (vals[i] ? (assign(i, null), setActive(i)) : setActive(i))}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const w = e.dataTransfer.getData("text/plain");
                  if (w && sub.bank.includes(w)) assign(i, w);
                }}
                aria-label={`Space ${i + 1}${vals[i] ? `, ${vals[i]}. Tap to clear.` : ""}`}
                className={`mx-1 inline-block min-w-[6.5rem] rounded-xl border-2 border-dashed px-3 py-0.5 text-center align-middle font-semibold leading-8 transition ${vals[i] ? "border-lav-400 bg-lav-100 text-lav-700" : active === i ? "border-aqua-500 bg-aqua-100 text-aqua-700 animate-pulse" : "border-lav-300 bg-white text-lav-300"}`}
              >
                {vals[i] ?? "tap here"}
              </button>
              {" "}<span>{it.after}</span>
            </p>
          </ItemRow>
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------- match */
function Match({ sub, value, onChange }: P<MatchSub>) {
  const vals: (number | null)[] = sub.stems.map((_, i) => ((value as (number | null)[] | undefined)?.[i]) ?? null);
  const set = (i: number, opt: number) => {
    const next = [...vals];
    if (next[i] === opt) next[i] = null;
    else {
      next.forEach((v, k) => { if (v === opt) next[k] = null; });
      next[i] = opt;
    }
    onChange(next);
  };
  const usedBy = (opt: number) => vals.findIndex((v) => v === opt);
  const hasMedia = sub.stems.some((s) => s.img || s.clock);
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-soft">{sub.optionsHeading}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {sub.options.map((o, k) => {
            const u = usedBy(k);
            return (
              <li key={k} className={`flex items-center gap-3 rounded-2xl px-3 py-2 ring-1 transition ${u >= 0 ? "bg-lav-100 ring-lav-300" : "bg-white ring-lav-100"}`}>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-aqua-500 text-base font-bold text-white">{LETTERS[k]}</span>
                <span className="flex-1 text-base">{o}</span>
                {u >= 0 && <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-lav-700" aria-label={`Used for item ${u + 1}`}>{u + 1}</span>}
              </li>
            );
          })}
        </ul>
      </div>
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-soft">{sub.stemsHeading}: choose a letter for each one</p>
        <ul className={hasMedia ? "grid gap-3 sm:grid-cols-2" : "space-y-2"}>
          {sub.stems.map((st, i) => (
            <li key={i} className="rounded-2xl bg-white/80 p-3 ring-1 ring-lav-100">
              <div className="flex items-center gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-lav-100 text-sm font-bold text-lav-700">{i + 1}</span>
                {st.clock && <ClockFace time={st.clock} size={96} />}
                {st.img && <img src={st.img} alt={st.alt} className="h-24 w-auto max-w-[55%] rounded-xl bg-white object-contain ring-1 ring-lav-100" />}
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-semibold leading-snug">
                    {st.text}
                    {!hasMedia && (
                      <span className={`ml-2 inline-block min-w-[6rem] rounded-lg border-b-2 px-2 ${vals[i] !== null ? "border-lav-400 bg-lav-100 font-medium text-lav-700" : "border-dashed border-lav-300 text-lav-300"}`}>
                        {vals[i] !== null ? sub.options[vals[i] as number] : "…"}
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`Choice for item ${i + 1}`}>
                {sub.options.map((_, k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => set(i, k)}
                    aria-pressed={vals[i] === k}
                    aria-label={`Item ${i + 1}: option ${LETTERS[k]}`}
                    className={`h-10 w-10 rounded-full text-base font-bold transition active:scale-90 ${vals[i] === k ? "bg-lav-500 text-white shadow" : "bg-lav-50 text-lav-700 ring-1 ring-lav-200 hover:bg-lav-100"}`}
                  >
                    {LETTERS[k]}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- mcq */
function Mcq({ sub, value, onChange }: P<McqSub>) {
  const vals: (number | null)[] = sub.items.map((_, i) => ((value as (number | null)[] | undefined)?.[i]) ?? null);
  const set = (i: number, k: number) => {
    const next = [...vals];
    next[i] = next[i] === k ? null : k;
    onChange(next);
  };
  return (
    <ol className="space-y-3">
      {sub.items.map((it, i) => {
        const hasBlank = it.prompt.includes("___");
        const [pre, post] = it.prompt.split("___");
        return (
          <ItemRow key={i} n={i + 1}>
            {hasBlank ? (
              <p className="mb-2 text-lg leading-relaxed">
                {pre}
                <span className={`mx-1 inline-block min-w-[6rem] rounded-lg border-b-2 px-2 text-center font-semibold ${vals[i] !== null ? "border-lav-400 bg-lav-100 text-lav-700" : "border-dashed border-lav-300 text-lav-300"}`}>
                  {vals[i] !== null ? it.options[vals[i] as number] : "…"}
                </span>
                {post}
              </p>
            ) : (
              <p className="mb-2 text-sm font-semibold text-ink-soft">Choose the word that is different.</p>
            )}
            <div className={`grid gap-2 grid-cols-1 ${it.options.length === 4 ? "min-[420px]:grid-cols-2" : it.options.length === 3 ? "min-[520px]:grid-cols-3" : "min-[420px]:grid-cols-2"}`}>
              {it.options.map((o, k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => set(i, k)}
                  aria-pressed={vals[i] === k}
                  className={`flex items-center gap-2 rounded-2xl px-3 py-2.5 text-left text-base font-medium transition active:scale-[.98] ${vals[i] === k ? "bg-lav-500 text-white shadow" : "bg-white text-ink ring-1 ring-lav-200 hover:bg-lav-50"}`}
                >
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${vals[i] === k ? "bg-white text-lav-600" : "bg-aqua-500 text-white"}`}>{LETTERS[k]}</span>
                  {o}
                </button>
              ))}
            </div>
          </ItemRow>
        );
      })}
    </ol>
  );
}

/* --------------------------------------------------------------------- tf */
function TrueFalse({ sub, value, onChange }: P<TfSub>) {
  const vals: (boolean | null)[] = sub.items.map((_, i) => ((value as (boolean | null)[] | undefined)?.[i]) ?? null);
  const set = (i: number, b: boolean) => {
    const next = [...vals];
    next[i] = next[i] === b ? null : b;
    onChange(next);
  };
  return (
    <div>
      {sub.image && (
        <div className="mb-3 overflow-hidden rounded-2xl bg-white p-2 ring-1 ring-lav-100">
          <img src={sub.image.src} alt={sub.image.alt} className="mx-auto w-full max-w-xl rounded-xl" />
        </div>
      )}
      <ol className="space-y-3">
        {sub.items.map((it, i) => (
          <ItemRow key={i} n={i + 1}>
            <p className="mb-2 text-lg leading-snug">{it.prompt}</p>
            <div className="grid max-w-sm grid-cols-2 gap-2" role="group" aria-label={`True or False for sentence ${i + 1}`}>
              {[true, false].map((b) => (
                <button
                  key={String(b)}
                  type="button"
                  onClick={() => set(i, b)}
                  aria-pressed={vals[i] === b}
                  className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-base font-bold transition active:scale-95 ${vals[i] === b ? "bg-lav-500 text-white shadow" : "bg-white text-ink ring-1 ring-lav-200 hover:bg-lav-50"}`}
                >
                  {b ? <Check size={18} strokeWidth={3} /> : <X size={18} strokeWidth={3} />}
                  {b ? "True" : "False"}
                </button>
              ))}
            </div>
          </ItemRow>
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------ order */
function Order({ sub, value, onChange }: P<OrderSub>) {
  const vals: number[][] = sub.items.map((_, i) => ((value as number[][] | undefined)?.[i]) ?? []);
  const update = (i: number, arr: number[]) => {
    const next = vals.map((v) => [...v]);
    next[i] = arr;
    onChange(next);
  };
  return (
    <ol className="space-y-3">
      {sub.items.map((it, i) => {
        const placed = vals[i];
        const pool = it.tiles.map((_, k) => k).filter((k) => !placed.includes(k));
        return (
          <ItemRow key={i} n={i + 1}>
            <div className="min-h-[3.4rem] rounded-2xl border-2 border-dashed border-lav-300 bg-white p-2" aria-label={`Your sentence ${i + 1}`}>
              {placed.length === 0 ? (
                <span className="block px-1 py-2 text-base text-lav-300">Your sentence will appear here…</span>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {placed.map((k, pos) => (
                    <button key={pos} type="button" onClick={() => update(i, placed.filter((_, p) => p !== pos))} className="rounded-xl bg-lav-500 px-3 py-1.5 text-base font-semibold text-white shadow-sm transition active:scale-95" aria-label={`Remove ${it.tiles[k]}`}>
                      {it.tiles[k]}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {pool.map((k) => (
                <button key={k} type="button" onClick={() => update(i, [...placed, k])} className="rounded-xl bg-sun-100 px-3 py-1.5 text-base font-semibold text-ink ring-1 ring-sun-400 transition hover:-translate-y-0.5 active:scale-95">
                  {it.tiles[k]}
                </button>
              ))}
              {placed.length > 0 && (
                <button type="button" onClick={() => update(i, [])} className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-lav-600 hover:bg-lav-100">
                  <RotateCcw size={14} /> Start again
                </button>
              )}
            </div>
          </ItemRow>
        );
      })}
    </ol>
  );
}

/* ------------------------------------------------------------------- fill */
function Fill({ sub, value, onChange }: P<FillSub>) {
  const vals = (value as string[] | undefined) ?? [];
  const set = (k: number, v: string) => {
    const total = sub.items.reduce((t, it) => t + it.segments.filter((s) => typeof s !== "string").length, 0);
    const next = Array.from({ length: total }, (_, j) => vals[j] ?? "");
    next[k] = v;
    onChange(next);
  };
  let k = 0;
  return (
    <div>
      {sub.timetable && <Timetable />}
      <ol className="space-y-3">
        {sub.items.map((it, i) => (
          <ItemRow key={i} n={i + 1}>
            <div className="flex flex-col gap-2 min-[480px]:flex-row min-[480px]:items-center min-[480px]:gap-3">
              {it.clock && <ClockFace time={it.clock} size={96} />}
              <p className="min-w-0 flex-1 text-lg leading-[2.7rem]">
                {it.segments.map((s, j) => {
                  if (typeof s === "string") return <span key={j} className="whitespace-pre-wrap">{s}</span>;
                  const idx = k++;
                  return (
                    <input
                      key={j}
                      value={vals[idx] ?? ""}
                      onChange={(e) => set(idx, e.target.value)}
                      aria-label={`Answer for sentence ${i + 1}, space ${idx + 1}`}
                      autoComplete="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      style={{ width: `min(calc(100% - 1.6rem), ${Math.max(s.width ?? 9, 7) + 7}ch)` }}
                      className="mx-1 inline-block align-middle rounded-xl border-2 border-lav-200 bg-white px-3 py-1.5 text-center text-lg font-semibold text-lav-700 outline-none transition focus:border-aqua-500 focus:ring-4 focus:ring-aqua-100"
                    />
                  );
                })}
              </p>
            </div>
          </ItemRow>
        ))}
      </ol>
    </div>
  );
}

/* ---------------------------------------------------------------- rewrite */
function Rewrite({ sub, value, onChange }: P<RewriteSub>) {
  const vals = (value as string[] | undefined) ?? [];
  const set = (i: number, v: string) => {
    const next = sub.items.map((_, j) => vals[j] ?? "");
    next[i] = v;
    onChange(next);
  };
  return (
    <ol className="space-y-3">
      {sub.items.map((it, i) => (
        <ItemRow key={i} n={i + 1}>
          <p className="mb-2 inline-block rounded-xl bg-sun-100 px-3 py-1.5 text-lg font-medium ring-1 ring-sun-300">{it.text}</p>
          <input
            value={vals[i] ?? ""}
            onChange={(e) => set(i, e.target.value)}
            aria-label={`Write sentence ${i + 1} correctly`}
            placeholder="Write the sentence here"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="block w-full rounded-xl border-2 border-lav-200 bg-white px-3 py-2.5 text-lg text-ink outline-none transition placeholder:text-lav-300 focus:border-aqua-500 focus:ring-4 focus:ring-aqua-100"
          />
        </ItemRow>
      ))}
    </ol>
  );
}

export function SubControl({ sub, value, onChange }: { sub: Sub; value: unknown; onChange: (v: unknown) => void }) {
  switch (sub.kind) {
    case "wordbank": return <WordBank sub={sub} value={value} onChange={onChange} />;
    case "match": return <Match sub={sub} value={value} onChange={onChange} />;
    case "mcq": return <Mcq sub={sub} value={value} onChange={onChange} />;
    case "tf": return <TrueFalse sub={sub} value={value} onChange={onChange} />;
    case "order": return <Order sub={sub} value={value} onChange={onChange} />;
    case "fill": return <Fill sub={sub} value={value} onChange={onChange} />;
    case "rewrite": return <Rewrite sub={sub} value={value} onChange={onChange} />;
  }
}

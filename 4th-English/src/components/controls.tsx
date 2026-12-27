import { useMemo, useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import type {
  SubpartChooseForm,
  SubpartWordBank,
  SubpartMapMCQ,
  SubpartOrdering,
  SubpartMatching,
  SubpartFill,
  SubpartFillDouble,
  SubpartReadingMCQ,
  SubpartTF,
  SubpartMiniMCQ,
} from "../examData";
import { Street9Map, MiniBehind, MiniBetween, MiniNextTo } from "./maps";

/* ---------- shared bits ---------- */

function OptionButton({
  label,
  text,
  selected,
  onSelect,
}: {
  label: string;
  text: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`opt-btn flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left text-[15px] ${
        selected
          ? "border-cyan-500 bg-cyan-50 shadow-[0_2px_0_0_#06b6d4]"
          : "border-slate-200 bg-white hover:border-cyan-300 hover:bg-cyan-50/50"
      }`}
    >
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-display text-[14px] font-black ${
          selected ? "bg-cyan-500 text-white" : "bg-slate-100 text-slate-600"
        }`}
      >
        {label}
      </span>
      <span className={`font-medium ${selected ? "text-slate-900" : "text-slate-700"}`}>{text}</span>
      {selected && <Check className="ml-auto h-4 w-4 shrink-0 text-cyan-600" />}
    </button>
  );
}

/* ---------- 1A / 6A choose-form ---------- */

export function ChooseFormControl({
  sub,
  value,
  onChange,
}: {
  sub: SubpartChooseForm;
  value: Record<string, any>;
  onChange: (itemId: string, label: string) => void;
}) {
  return (
    <div className="space-y-4">
      {sub.items.map((it, idx) => (
        <div key={it.id} className="rounded-2xl border border-slate-200 bg-[#faf8f3] p-3 sm:p-4">
          <p className="mb-3 text-[15px] leading-relaxed text-slate-800">
            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0a2f52] font-display text-[13px] font-black text-white">
              {idx + 1}
            </span>
            <span className="font-medium">{it.lead}</span>{" "}
            <span className="mx-1 inline-block min-w-[72px] rounded-lg border-b-[3px] border-dashed border-cyan-500 bg-white px-2 py-0.5 text-center font-bold text-cyan-700">
              {value[it.id]
                ? it.options.find((o) => o.label === value[it.id])?.text || "___"
                : "___"}
            </span>{" "}
            <span className="font-medium">{it.tail}</span>
          </p>
          <div className={`grid gap-2 ${it.options.length > 3 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
            {it.options.map((o) => (
              <OptionButton
                key={o.label}
                label={o.label}
                text={o.text}
                selected={value[it.id] === o.label}
                onSelect={() => onChange(it.id, o.label)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- word bank ---------- */

export function WordBankControl({
  sub,
  value,
  onChange,
}: {
  sub: SubpartWordBank;
  value: Record<string, any>;
  onChange: (sentenceId: string, word: string | "") => void;
}) {
  const [active, setActive] = useState<string | null>(sub.sentences[0]?.id ?? null);
  const used = useMemo(() => {
    const s = new Set<string>();
    for (const k of Object.keys(value)) {
      if (value[k]) s.add(String(value[k]));
    }
    return s;
  }, [value]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-dashed border-cyan-300 bg-cyan-50/60 p-3">
        <p className="mb-2 text-[12px] font-bold tracking-wider text-cyan-800">WORD BOX — TAP A WORD, THEN TAP A GAP</p>
        <div className="flex flex-wrap gap-2">
          {sub.bank.map((w) => {
            const isUsed = used.has(w);
            return (
              <button
                key={w}
                type="button"
                onClick={() => {
                  if (!active) return;
                  if (isUsed && value[active] !== w) return;
                  onChange(active, w);
                  // move to next empty
                  const next = sub.sentences.find((s) => s.id !== active && !value[s.id]);
                  if (next) setActive(next.id);
                }}
                disabled={isUsed && value[active || ""] !== w}
                className={`chip-btn rounded-xl px-4 py-2 font-display text-[15px] font-extrabold ${
                  isUsed
                    ? "bg-slate-200 text-slate-400 line-through"
                    : "bg-white text-[#0a2f52] shadow-sm ring-2 ring-cyan-500/60 hover:bg-cyan-500 hover:text-white"
                }`}
              >
                {w}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        {sub.sentences.map((s, idx) => {
          const filled = value[s.id];
          const isActive = active === s.id;
          return (
            <div
              key={s.id}
              className={`rounded-2xl border-2 p-3 text-[15px] leading-relaxed sm:p-4 ${
                isActive ? "border-cyan-500 bg-cyan-50/50" : "border-slate-200 bg-white"
              }`}
            >
              <p className="text-slate-800">
                <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0a2f52] font-display text-[13px] font-black text-white">
                  {idx + 1}
                </span>
                <span className="font-medium">{s.before}</span>{" "}
                <button
                  type="button"
                  onClick={() => setActive(s.id)}
                  className={`mx-1 inline-block min-w-[110px] rounded-lg border-b-[3px] px-3 py-1 text-center font-bold ${
                    filled
                      ? "border-solid border-emerald-500 bg-emerald-50 text-emerald-800"
                      : isActive
                        ? "border-dashed border-cyan-500 bg-white text-cyan-700"
                        : "border-dashed border-slate-300 bg-slate-50 text-slate-400"
                  }`}
                >
                  {filled || "___"}
                </button>{" "}
                <span className="font-medium">{s.after}</span>
              </p>
              {filled && (
                <button
                  type="button"
                  onClick={() => onChange(s.id, "")}
                  className="mt-2 inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[12px] font-bold text-slate-500 hover:bg-slate-200"
                >
                  <X className="h-3.5 w-3.5" /> Clear
                </button>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-[13px] text-slate-500">
        Tip: tap a gap to select it, then tap a word from the box. Tap Clear to try again.
      </p>
    </div>
  );
}

/* ---------- map MCQ ---------- */

export function MapMCQControl({
  sub,
  value,
  onChange,
}: {
  sub: SubpartMapMCQ;
  value: Record<string, any>;
  onChange: (itemId: string, label: string) => void;
}) {
  return (
    <div className="space-y-4">
      <Street9Map />
      <div className="space-y-3">
        {sub.items.map((it, idx) => (
          <div key={it.id} className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
            <p className="mb-3 text-[15px] font-semibold text-slate-900">
              <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0a2f52] font-display text-[13px] font-black text-white">
                {idx + 1}
              </span>
              {it.prompt}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {it.options.map((o) => (
                <OptionButton
                  key={o.label}
                  label={o.label}
                  text={o.text}
                  selected={value[it.id] === o.label}
                  onSelect={() => onChange(it.id, o.label)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- ordering ---------- */

function OrderingItem({
  shuffled,
  correctLen,
  value,
  onChange,
  index,
}: {
  shuffled: string[];
  correctLen: number;
  value: string[];
  onChange: (next: string[]) => void;
  index: number;
}) {
  const built: string[] = Array.isArray(value) ? value : [];
  // compute pool words still unused (multiset difference)
  const poolCounts: Record<string, number> = {};
  for (const w of shuffled) poolCounts[w] = (poolCounts[w] || 0) + 1;
  for (const b of built) poolCounts[b] = (poolCounts[b] || 0) - 1;
  const remList: string[] = [];
  for (const w of shuffled) {
    if ((poolCounts[w] || 0) > 0) {
      remList.push(w);
      poolCounts[w]--;
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-[#faf8f3] p-3 sm:p-4">
      <p className="mb-2 text-[13px] font-bold tracking-wide text-slate-500">
        SENTENCE {index + 1} — TAP THE WORDS IN ORDER
      </p>
      {/* built sentence */}
      <div className="mb-3 min-h-[52px] rounded-xl border-2 border-dashed border-cyan-300 bg-white p-2">
        {built.length === 0 ? (
          <p className="px-2 py-2 text-[14px] text-slate-400">Your sentence will appear here…</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {built.map((w, i) => (
              <button
                key={`${w}-${i}`}
                type="button"
                onClick={() => {
                  const next = [...built];
                  next.splice(i, 1);
                  onChange(next);
                }}
                title="Tap to remove"
                className="chip-btn rounded-lg bg-[#0a2f52] px-2.5 py-1.5 text-[14px] font-bold text-white hover:bg-red-500"
              >
                {w}
              </button>
            ))}
          </div>
        )}
      </div>
      {/* word pool */}
      <div className="flex flex-wrap gap-2">
        {remList.map((w, i) => (
          <button
            key={`${w}-pool-${i}`}
            type="button"
            onClick={() => {
              if (built.length >= correctLen) return;
              onChange([...built, w]);
            }}
            className="chip-btn rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 font-display text-[15px] font-extrabold text-slate-700 hover:border-cyan-400 hover:bg-cyan-50"
          >
            {w}
          </button>
        ))}
        {remList.length === 0 && (
          <span className="text-[13px] font-semibold text-emerald-600">All words used. Tap a word above to remove it.</span>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-[12px] font-semibold text-slate-400">
          {built.length}/{correctLen} words
        </span>
        <button
          type="button"
          onClick={() => onChange([])}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[12px] font-bold text-slate-500 hover:bg-slate-200"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Start again
        </button>
      </div>
    </div>
  );
}

export function OrderingControl({
  sub,
  value,
  onChange,
}: {
  sub: SubpartOrdering;
  value: Record<string, any>;
  onChange: (itemId: string, words: string[]) => void;
}) {
  return (
    <div className="space-y-4">
      {sub.items.map((it, idx) => (
        <OrderingItem
          key={it.id}
          shuffled={it.shuffled}
          correctLen={it.correct.length}
          value={value[it.id] || []}
          onChange={(next) => onChange(it.id, next)}
          index={idx}
        />
      ))}
      <p className="text-[13px] text-slate-500">
        Tap words to build each sentence. Tap a word in your sentence to remove it.
      </p>
    </div>
  );
}

/* ---------- matching ---------- */

export function MatchingControl({
  sub,
  value,
  onChange,
}: {
  sub: SubpartMatching;
  value: Record<string, any>;
  onChange: (leftId: string, right: string) => void;
}) {
  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-[#0a2f52] px-3 py-2 text-[13px] font-semibold text-cyan-100">
        {sub.leftIntro} Each ending is used once.
      </p>
      {sub.pairs.map((p, idx) => (
        <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
          <p className="mb-2.5 text-[15px] font-semibold text-slate-900">
            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600 font-display text-[13px] font-black text-white">
              {idx + 1}
            </span>
            {p.left}
          </p>
          <div className="grid gap-2">
            {sub.rightPool.map((r, ri) => {
              const labels = ["A", "B", "C", "D", "E"];
              const selected = value[p.id] === r;
              // disable if used elsewhere
              const usedElsewhere = Object.entries(value).some(
                ([k, v]) => k !== p.id && v === r
              );
              return (
                <button
                  key={r}
                  type="button"
                  disabled={usedElsewhere && !selected}
                  onClick={() => onChange(p.id, selected ? "" : r)}
                  className={`opt-btn flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2 text-left text-[14px] ${
                    selected
                      ? "border-emerald-500 bg-emerald-50"
                      : usedElsewhere
                        ? "border-slate-100 bg-slate-50 opacity-40"
                        : "border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/50"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-display text-[12px] font-black ${
                      selected ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {labels[ri]}
                  </span>
                  <span className={selected ? "font-semibold text-slate-900" : "text-slate-600"}>{r}</span>
                  {selected && <Check className="ml-auto h-4 w-4 text-emerald-600" />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- fill (single input) ---------- */

export function FillControl({
  sub,
  value,
  onChange,
}: {
  sub: SubpartFill;
  value: Record<string, any>;
  onChange: (itemId: string, text: string) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {sub.items.map((it, idx) => (
        <div key={it.id} className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
          <p className="mb-2 text-[15px] font-semibold text-slate-800">
            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-orange-500 font-display text-[13px] font-black text-white">
              {idx + 1}
            </span>
            {it.before}
          </p>
          <input
            type="text"
            value={value[it.id] || ""}
            onChange={(e) => onChange(it.id, e.target.value)}
            placeholder="Write the word…"
            autoComplete="off"
            spellCheck={false}
            className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3 py-2.5 text-[16px] font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white"
          />
          {it.after && <p className="mt-1 text-[14px] text-slate-600">{it.after}</p>}
        </div>
      ))}
    </div>
  );
}

/* ---------- fill-double ---------- */

export function FillDoubleControl({
  sub,
  value,
  onChange,
}: {
  sub: SubpartFillDouble;
  value: Record<string, any>;
  onChange: (itemId: string, field: "be" | "verb", text: string) => void;
}) {
  return (
    <div className="space-y-3">
      {sub.items.map((it, idx) => {
        const cur = (value[it.id] as { be?: string; verb?: string }) || {};
        return (
          <div key={it.id} className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
            <p className="mb-2 text-[15px] text-slate-800">
              <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-orange-500 font-display text-[13px] font-black text-white">
                {idx + 1}
              </span>
              <span className="font-semibold">{it.before}</span>
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                value={cur.be || ""}
                onChange={(e) => onChange(it.id, "be", e.target.value)}
                placeholder="am / is / are"
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3 py-2 text-[15px] font-bold text-slate-900 outline-none placeholder:text-[13px] placeholder:font-normal placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white sm:max-w-[150px]"
              />
              <input
                type="text"
                value={cur.verb || ""}
                onChange={(e) => onChange(it.id, "verb", e.target.value)}
                placeholder="verb + -ing"
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3 py-2 text-[15px] font-bold text-slate-900 outline-none placeholder:text-[13px] placeholder:font-normal placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white sm:max-w-[190px]"
              />
              <span className="text-[15px] font-medium text-slate-700">{it.middle}</span>
            </div>
            <p className="mt-2 inline-block rounded-lg bg-amber-50 px-2.5 py-1 text-[13px] font-semibold text-amber-800 ring-1 ring-amber-200">
              Use: {it.hint} + -ing
            </p>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- reading MCQ ---------- */

export function ReadingMCQControl({
  sub,
  value,
  onChange,
}: {
  sub: SubpartReadingMCQ;
  value: Record<string, any>;
  onChange: (itemId: string, label: string) => void;
}) {
  return (
    <div className="space-y-3">
      {sub.items.map((it, idx) => (
        <div key={it.id} className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
          <p className="mb-3 text-[15px] font-semibold text-slate-900">
            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0a2f52] font-display text-[13px] font-black text-white">
              {idx + 1}
            </span>
            {it.prompt}
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {it.options.map((o) => (
              <OptionButton
                key={o.label}
                label={o.label}
                text={o.text}
                selected={value[it.id] === o.label}
                onSelect={() => onChange(it.id, o.label)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- true / false ---------- */

export function TrueFalseControl({
  sub,
  value,
  onChange,
}: {
  sub: SubpartTF;
  value: Record<string, any>;
  onChange: (itemId: string, v: boolean) => void;
}) {
  return (
    <div className="space-y-3">
      {sub.items.map((it, idx) => {
        const v = value[it.id];
        const isTrue = v === true || v === "true";
        const isFalse = v === false || v === "false";
        return (
          <div key={it.id} className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
            <p className="mb-3 text-[15px] font-medium text-slate-800">
              <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0a2f52] font-display text-[13px] font-black text-white">
                {idx + 1}
              </span>
              {it.prompt}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:max-w-[340px]">
              <button
                type="button"
                onClick={() => onChange(it.id, true)}
                aria-pressed={isTrue}
                className={`opt-btn rounded-xl border-2 px-4 py-2.5 font-display text-[15px] font-black ${
                  isTrue
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700 shadow-[0_2px_0_0_#059669]"
                    : "border-slate-200 bg-white text-slate-500 hover:border-emerald-300"
                }`}
              >
                True
              </button>
              <button
                type="button"
                onClick={() => onChange(it.id, false)}
                aria-pressed={isFalse}
                className={`opt-btn rounded-xl border-2 px-4 py-2.5 font-display text-[15px] font-black ${
                  isFalse
                    ? "border-red-400 bg-red-50 text-red-600 shadow-[0_2px_0_0_#f87171]"
                    : "border-slate-200 bg-white text-slate-500 hover:border-red-300"
                }`}
              >
                False
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- mini MCQ (7B with diagrams) ---------- */

export function MiniMCQControl({
  sub,
  value,
  onChange,
}: {
  sub: SubpartMiniMCQ;
  value: Record<string, any>;
  onChange: (itemId: string, label: string) => void;
}) {
  return (
    <div className="space-y-3">
      {sub.items.map((it, idx) => (
        <div key={it.id} className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
          <div className="mb-3 flex justify-center rounded-xl bg-slate-50 p-3">
            {it.id === "7B-1" && <MiniBetween />}
            {it.id === "7B-2" && <MiniBehind />}
            {it.id === "7B-3" && <MiniNextTo />}
          </div>
          <p className="mb-3 text-[15px] font-semibold text-slate-900">
            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0a2f52] font-display text-[13px] font-black text-white">
              {idx + 1}
            </span>
            {it.prompt}
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {it.options.map((o) => (
              <OptionButton
                key={o.label}
                label={o.label}
                text={o.text}
                selected={value[it.id] === o.label}
                onSelect={() => onChange(it.id, o.label)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

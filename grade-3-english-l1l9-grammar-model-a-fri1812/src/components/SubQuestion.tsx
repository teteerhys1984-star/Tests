import type { Sub } from "../data/exam";
import type { Answer } from "../lib/scoring";
import Clock from "./Clock";

interface Props {
  sub: Sub;
  value: Answer | undefined;
  onChange: (v: Answer) => void;
}

const accent: Record<string, string> = {
  a: "border-l-rose bg-blush/40",
  b: "border-l-violet bg-lilac/40",
  c: "border-l-teal bg-aqua/40",
};
const badge: Record<string, string> = {
  a: "bg-rose text-white",
  b: "bg-violet text-white",
  c: "bg-teal text-white",
};

/** Large, comfortable answer buttons for choose / true-false items. */
function Choices({ sub, value, onChange }: Props) {
  const isTf = sub.kind === "tf";
  return (
    <div role="radiogroup" aria-label={`Choices for part (${sub.label})`} className={isTf ? "grid grid-cols-2 gap-3" : "grid gap-3"}>
      {(sub.options ?? []).map((opt) => {
        const on = value === opt;
        return (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(opt)}
            className={`flex min-h-14 items-center gap-3 rounded-2xl border-[3px] px-4 py-3 text-left text-lg font-bold transition active:scale-[0.98] ${
              on
                ? "border-violet-deep bg-violet text-white shadow-md"
                : "border-lilac bg-white text-ink hover:border-violet hover:bg-lilac/60"
            } ${isTf ? "justify-center text-center text-xl" : ""}`}
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[3px] ${
                on ? "border-white bg-white" : "border-violet bg-white"
              } ${isTf ? "hidden" : ""}`}
              aria-hidden="true"
            >
              {on && <span className="h-2.5 w-2.5 rounded-full bg-violet" />}
            </span>
            <span>{opt}</span>
          </button>
        );
      })}
    </div>
  );
}

function TextBox({ sub, value, onChange }: Props) {
  return (
    <input
      type="text"
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
      autoComplete="off"
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      aria-label={`Your answer for part (${sub.label})`}
      placeholder="Type here"
      dir="ltr"
      className="h-14 w-full rounded-2xl border-[3px] border-lilac bg-white px-4 text-xl font-bold text-ink placeholder:font-semibold placeholder:text-ink-soft/60 focus:border-violet focus:outline-none"
    />
  );
}

/** Tap word tiles to build a sentence. */
function Order({ sub, value, onChange }: Props) {
  const placed = Array.isArray(value) ? value : [];
  const chips = sub.chips ?? [];
  return (
    <div className="space-y-3">
      <div
        aria-label="Your sentence"
        className="flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-[3px] border-dashed border-violet/50 bg-white p-3"
      >
        {placed.length === 0 && <span className="px-1 text-base font-semibold text-ink-soft">Your sentence will be here.</span>}
        {placed.map((ci, pos) => (
          <button
            key={`${ci}-${pos}`}
            type="button"
            onClick={() => onChange(placed.filter((_, k) => k !== pos))}
            aria-label={`Remove word ${chips[ci]}`}
            className="min-h-11 rounded-xl border-2 border-violet-deep bg-violet px-3 py-1.5 text-lg font-bold text-white shadow active:scale-95"
          >
            {chips[ci]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2" aria-label="Word tiles">
        {chips.map((w, ci) => {
          const used = placed.includes(ci);
          return (
            <button
              key={ci}
              type="button"
              disabled={used}
              onClick={() => onChange([...placed, ci])}
              className={`min-h-11 rounded-xl border-2 px-3 py-1.5 text-lg font-bold transition active:scale-95 ${
                used ? "border-lilac bg-lilac/40 text-ink-soft/40" : "border-peach bg-butter text-ink shadow-sm hover:bg-peach"
              }`}
            >
              {w}
            </button>
          );
        })}
        {placed.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="ml-auto min-h-11 rounded-xl border-2 border-rose px-3 py-1.5 text-base font-extrabold text-rose-deep hover:bg-blush"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

export default function SubQuestion({ sub, value, onChange }: Props) {
  const timeLabel = sub.clock ? "A clock. Look at the hands to read the time." : undefined;
  return (
    <section className={`rounded-3xl border-2 border-l-[10px] border-lilac p-4 sm:p-5 ${accent[sub.label]}`} aria-label={`Part (${sub.label})`}>
      <div className="mb-3 flex items-start gap-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg font-extrabold ${badge[sub.label]}`}>
          {sub.label}
        </span>
        <div className="min-w-0 flex-1">
          {sub.promptAr ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="arabic rounded-2xl border-2 border-peach bg-butter px-5 py-2 text-3xl font-bold leading-relaxed text-ink" lang="ar" dir="rtl">
                {sub.promptAr}
              </span>
              <span className="text-lg font-bold text-ink-soft">{sub.prompt}</span>
            </div>
          ) : (
            <p className="pt-1 text-lg font-bold leading-snug text-ink sm:text-xl">{sub.prompt}</p>
          )}
        </div>
      </div>
      <div className={sub.clock ? "flex flex-col items-center gap-4 sm:flex-row sm:items-center" : ""}>
        {sub.clock && <Clock h={sub.clock.h} m={sub.clock.m} label={timeLabel} />}
        <div className={sub.clock ? "w-full flex-1" : ""}>
          {(sub.kind === "choice" || sub.kind === "tf") && <Choices sub={sub} value={value} onChange={onChange} />}
          {(sub.kind === "text" || sub.kind === "vocab") && <TextBox sub={sub} value={value} onChange={onChange} />}
          {sub.kind === "order" && <Order sub={sub} value={value} onChange={onChange} />}
        </div>
      </div>
    </section>
  );
}

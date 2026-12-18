import { useMemo } from "react";
import type { Option, SubQuestion } from "../data/exam";
import { parseOrder } from "../lib/grading";

type InputProps = {
  sub: SubQuestion;
  value: string;
  onChange: (v: string) => void;
  /** When options are shown once above the item, only letters are drawn. */
  lettersOnly?: boolean;
  label: string;
};

const choiceBase =
  "flex w-full items-center gap-3 rounded-2xl border-4 px-3 py-3 text-left text-base font-bold transition active:scale-[0.99] sm:text-lg min-h-[3.5rem]";
const choiceIdle = "border-violet-100 bg-white text-violet-900 hover:border-pink-300 hover:bg-pink-50";
const choiceOn = "border-violet-500 bg-violet-100 text-violet-900 shadow-[0_4px_0_#a78bfa]";

function Badge({ children, on }: { children: React.ReactNode; on: boolean }) {
  return (
    <span
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-lg font-extrabold ${
        on ? "bg-violet-600 text-white" : "bg-pink-100 text-pink-600"
      }`}
    >
      {children}
    </span>
  );
}

export function McqInput({ sub, value, onChange, lettersOnly, label }: InputProps) {
  const options: Option[] = sub.options ?? [];
  if (lettersOnly) {
    return (
      <div role="radiogroup" aria-label={label} className="grid grid-cols-4 gap-2 sm:gap-3">
        {options.map((o) => {
          const on = value === o.letter;
          return (
            <button
              key={o.letter}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={`Option ${o.letter}`}
              onClick={() => onChange(o.letter)}
              data-testid={`${sub.id}-${o.letter}`}
              className={`flex h-14 items-center justify-center rounded-2xl border-4 font-display text-xl font-extrabold transition active:scale-95 ${
                on ? choiceOn : choiceIdle
              }`}
            >
              {o.letter}
            </button>
          );
        })}
      </div>
    );
  }
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-2.5 sm:grid-cols-2">
      {options.map((o) => {
        const on = value === o.letter;
        return (
          <button
            key={o.letter}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.letter)}
            data-testid={`${sub.id}-${o.letter}`}
            className={`${choiceBase} ${on ? choiceOn : choiceIdle}`}
          >
            <Badge on={on}>{o.letter}</Badge>
            <span className="min-w-0 flex-1 break-words">{o.text}</span>
          </button>
        );
      })}
    </div>
  );
}

export function TfInput({ sub, value, onChange, label }: InputProps) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-3">
      {["True", "False"].map((v) => {
        const on = value === v;
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(v)}
            data-testid={`${sub.id}-${v}`}
            className={`flex h-14 items-center justify-center rounded-2xl border-4 font-display text-xl font-extrabold transition active:scale-95 ${
              on ? choiceOn : choiceIdle
            }`}
          >
            {v}
          </button>
        );
      })}
    </div>
  );
}

export function TypeInput({ sub, value, onChange, label }: InputProps) {
  const arabic = sub.promptLang === "ar";
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      data-testid={`${sub.id}-input`}
      dir="ltr"
      lang="en"
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="none"
      spellCheck={false}
      maxLength={40}
      placeholder={arabic ? "Type the English word" : "Type your answer"}
      className="w-full rounded-2xl border-4 border-violet-200 bg-white px-4 py-3 text-lg font-bold text-violet-900 placeholder:font-semibold placeholder:text-violet-300 focus:border-pink-400 focus:outline-none sm:text-xl"
    />
  );
}

export function OrderInput({ sub, value, onChange, label }: InputProps) {
  const tokens = sub.tokens ?? [];
  const chosen = parseOrder(value);
  const remaining = useMemo(() => tokens.map((_, i) => i).filter((i) => !chosen.includes(i)), [tokens, chosen]);
  const set = (list: number[]) => onChange(list.join(","));

  return (
    <div aria-label={label} data-testid={`${sub.id}-order`}>
      <div
        className="flex min-h-[4rem] flex-wrap items-center gap-2 rounded-2xl border-4 border-dashed border-violet-200 bg-violet-50/70 p-2.5"
        aria-live="polite"
      >
        {chosen.length === 0 && <span className="px-1 text-sm font-semibold text-violet-300">Your sentence will appear here</span>}
        {chosen.map((idx, pos) => (
          <button
            key={`${idx}-${pos}`}
            type="button"
            onClick={() => set(chosen.filter((_, p) => p !== pos))}
            aria-label={`Remove ${tokens[idx]}`}
            data-testid={`${sub.id}-placed-${pos}`}
            className="rounded-xl border-4 border-violet-500 bg-violet-100 px-3 py-2 text-base font-extrabold text-violet-900 shadow-[0_3px_0_#a78bfa] active:scale-95 sm:text-lg"
          >
            {tokens[idx]}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {remaining.map((idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => set([...chosen, idx])}
            data-testid={`${sub.id}-token-${tokens[idx]}`}
            className="rounded-xl border-4 border-pink-200 bg-white px-3 py-2 text-base font-extrabold text-pink-700 shadow-[0_3px_0_#fbcfe8] transition hover:bg-pink-50 active:translate-y-0.5 active:shadow-none sm:text-lg"
          >
            {tokens[idx]}
          </button>
        ))}
      </div>
      {chosen.length > 0 && (
        <button
          type="button"
          onClick={() => set([])}
          className="mt-3 rounded-full bg-violet-100 px-4 py-2 text-sm font-extrabold text-violet-700 hover:bg-violet-200"
        >
          Start again
        </button>
      )}
    </div>
  );
}

export function SubInput(props: InputProps) {
  switch (props.sub.kind) {
    case "mcq":
      return <McqInput {...props} />;
    case "tf":
      return <TfInput {...props} />;
    case "type":
      return <TypeInput {...props} />;
    case "order":
      return <OrderInput {...props} />;
  }
}

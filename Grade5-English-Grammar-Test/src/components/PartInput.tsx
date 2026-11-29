import { useMemo } from "react";
import type { Answer, Badge, Part } from "../exam/types";
import { AppIcon, CheckIcon } from "./Art";

const BADGES: Record<Badge, { label: string; icon: string; cls: string }> = {
  S: { label: "Subject", icon: "user", cls: "bg-sky-100 text-sky-900 border-sky-300" },
  V: { label: "Verb", icon: "zap", cls: "bg-orange-100 text-orange-900 border-orange-300" },
  O: { label: "Object", icon: "target", cls: "bg-emerald-100 text-emerald-900 border-emerald-300" },
};

interface Props {
  part: Part;
  answer: Answer | undefined;
  onChange: (a: Answer) => void;
}

const chipBase =
  "min-h-12 rounded-2xl border-2 px-4 py-2 text-lg font-bold leading-snug transition active:scale-95 select-none";
const chipIdle = "border-sky-200 bg-white text-ink hover:bg-sky-50";
const chipOn = "border-sky-600 bg-sky-500 text-white shadow-[0_3px_0_#0369a1]";

/** Sentence with a "___" blank, showing the picked word inside the blank. */
function Prompt({ text, fill }: { text: string; fill?: string }) {
  if (!text.includes("___")) return <p className="text-lg font-bold">{text}</p>;
  const [before, ...rest] = text.split("___");
  const after = rest.join("___");
  return (
    <p className="text-xl font-extrabold leading-loose">
      {before}
      <span
        className={`mx-1 inline-block min-w-16 rounded-xl border-b-4 px-3 text-center align-baseline ${
          fill ? "border-sky-500 bg-sky-100 text-sky-900" : "border-orange-400 bg-amber-50 text-transparent"
        }`}
      >
        {fill || "___"}
      </span>
      {after}
    </p>
  );
}

export function PartInput({ part, answer, onChange }: Props) {
  const header = (
    <div className="mb-3 space-y-2">
      {part.badge && (
        <span className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-sm font-extrabold ${BADGES[part.badge].cls}`}>
          <AppIcon name={BADGES[part.badge].icon} size={18} />
          {BADGES[part.badge].label}
        </span>
      )}
      {part.sentence && (
        <p className="rounded-2xl bg-amber-50 px-3 py-2 text-xl font-extrabold text-ink ring-2 ring-amber-200 break-words">
          {part.sentence}
        </p>
      )}
    </div>
  );

  if (part.kind === "choice") {
    const selected = typeof answer === "string" ? answer : "";
    const long = part.options.some((o) => o.length > 16);
    return (
      <div>
        {header}
        <Prompt text={part.prompt} fill={selected} />
        <div
          role="radiogroup"
          aria-label={`Choices for question ${part.id}`}
          className={`mt-3 ${long ? "grid grid-cols-1 gap-3" : "flex flex-wrap gap-3"}`}
        >
          {part.options.map((opt) => {
            const on = selected === opt;
            return (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onChange(opt)}
                className={`${chipBase} ${on ? chipOn : chipIdle} ${long ? "w-full text-left" : "min-w-16"} flex items-center justify-center gap-2`}
              >
                {on && <CheckIcon size={18} />}
                <span className="break-words">{opt}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (part.kind === "multi") {
    const picked = Array.isArray(answer) ? (answer as string[]) : [];
    const toggle = (w: string) => onChange(picked.includes(w) ? picked.filter((x) => x !== w) : [...picked, w]);
    return (
      <div>
        {header}
        <p className="text-lg font-bold">{part.prompt}</p>
        <div className="mt-3 flex flex-wrap gap-3" role="group" aria-label="Tap all that apply">
          {part.options.map((opt) => {
            const on = picked.includes(opt);
            return (
              <button
                key={opt}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(opt)}
                className={`${chipBase} ${on ? "border-emerald-600 bg-emerald-500 text-white shadow-[0_3px_0_#047857]" : chipIdle} flex items-center gap-2`}
              >
                {on && <CheckIcon size={18} />}
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (part.kind === "text") {
    const value = typeof answer === "string" ? answer : "";
    return (
      <div>
        {header}
        <label className="block">
          <span className="block text-lg font-bold">{part.prompt}</span>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={part.placeholder ?? "Type your answer"}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={80}
            aria-label={`Your answer for ${part.id}`}
            className="mt-2 min-h-12 w-full rounded-2xl border-2 border-sky-300 bg-white px-4 py-2 text-lg font-bold text-ink placeholder:font-semibold placeholder:text-slate-400 focus:border-sky-600"
          />
        </label>
      </div>
    );
  }

  // order
  return <OrderInput part={part} answer={answer} onChange={onChange} header={header} />;
}

function OrderInput({
  part,
  answer,
  onChange,
  header,
}: {
  part: Extract<Part, { kind: "order" }>;
  answer: Answer | undefined;
  onChange: (a: Answer) => void;
  header: React.ReactNode;
}) {
  const placed = useMemo(() => (Array.isArray(answer) ? (answer as number[]) : []), [answer]);
  const remaining = part.words.map((_, i) => i).filter((i) => !placed.includes(i));
  return (
    <div>
      {header}
      <p className="text-lg font-bold">{part.prompt}</p>
      <div
        aria-label="Your sentence"
        className="mt-3 flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-orange-300 bg-amber-50 p-2"
      >
        {placed.length === 0 && <span className="px-2 text-base font-semibold text-slate-500">Tap the words below.</span>}
        {placed.map((wi, pos) => (
          <button
            key={`${wi}-${pos}`}
            type="button"
            onClick={() => onChange(placed.filter((x) => x !== wi))}
            aria-label={`${part.words[wi]}, word ${pos + 1}. Tap to take it back.`}
            className={`${chipBase} border-sky-600 bg-sky-500 text-white shadow-[0_3px_0_#0369a1]`}
          >
            {part.words[wi]}
          </button>
        ))}
        {placed.length === part.words.length && (
          <span className="px-1 text-2xl font-extrabold text-sky-700" aria-hidden="true">
            {part.end}
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Word bank">
        {remaining.map((wi) => (
          <button
            key={wi}
            type="button"
            onClick={() => onChange([...placed, wi])}
            className={`${chipBase} ${chipIdle}`}
          >
            {part.words[wi]}
          </button>
        ))}
        {placed.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="min-h-12 rounded-2xl px-4 text-base font-extrabold text-orange-700 underline underline-offset-4"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

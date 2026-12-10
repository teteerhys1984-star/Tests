import { Fragment } from "react";
import type { Item, Question } from "../data/exam";

interface Props {
  q: Question;
  index: number;
  answers: Record<string, string>;
  onChange: (id: string, value: string) => void;
}

const textProps = {
  type: "text" as const,
  autoComplete: "off",
  autoCorrect: "off",
  autoCapitalize: "off",
  spellCheck: false,
  dir: "ltr" as const,
  lang: "en",
};

function InlineInput({ item, value, onChange, width = "w-44" }: { item: Item; value: string; onChange: (v: string) => void; width?: string }) {
  return (
    <input
      {...textProps}
      className={`field en mx-1 inline-block ${width} align-baseline`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={`Answer ${item.label}`}
    />
  );
}

function Select({ item, value, onChange }: { item: Item; value: string; onChange: (v: string) => void }) {
  return (
    <select
      className={`field en mx-1 inline-block min-w-[9.5rem] cursor-pointer ${value ? "border-primary/60 bg-bg2" : ""}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={`Choose answer ${item.label}`}
    >
      <option value="">Choose…</option>
      {item.options!.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

function Blanked({ prompt, render }: { prompt: string; render: () => React.ReactNode }) {
  const parts = prompt.split("____");
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>
          {p}
          {i < parts.length - 1 && render()}
        </Fragment>
      ))}
    </>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="mr-3 inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full bg-bg2 px-2 text-sm font-extrabold text-primary-dark">
      {children}
    </span>
  );
}

function ItemView({ item, value, onChange }: { item: Item; value: string; onChange: (v: string) => void }) {
  if (item.kind === "vocab") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-line bg-bg/60 p-3">
        <Badge>{item.label}</Badge>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div dir="rtl" lang="ar" className="ar w-fit text-lg font-bold">
            {item.prompt}
          </div>
          <input
            {...textProps}
            className="field en w-full"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`English for item ${item.label}`}
          />
        </div>
      </div>
    );
  }

  if (item.kind === "mcq") {
    return (
      <div className="en">
        <div className="mb-3 flex items-start">
          <Badge>{item.label}</Badge>
          <p className="text-[1.05rem] font-semibold leading-snug">{item.prompt.replace("____", "……")}</p>
        </div>
        <div className="grid gap-2 pl-0 sm:grid-cols-2 sm:pl-10" role="radiogroup" aria-label={`Question ${item.label}`}>
          {item.options!.map((o) => {
            const on = value === o;
            return (
              <label
                key={o}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border-[1.5px] px-4 py-2.5 transition ${
                  on ? "border-primary bg-bg2 font-bold" : "border-line bg-white hover:border-lilac hover:bg-bg"
                }`}
              >
                <input type="radio" className="sr-only" name={item.id} checked={on} onChange={() => onChange(o)} />
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                    on ? "border-primary bg-primary" : "border-lilac bg-white"
                  }`}
                >
                  {on && <span className="h-2 w-2 rounded-full bg-white" />}
                </span>
                <span>{o}</span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  if (item.kind === "multi") {
    const sel = new Set(value.split("|").filter(Boolean));
    const toggle = (o: string) => {
      const n = new Set(sel);
      if (n.has(o)) n.delete(o);
      else n.add(o);
      onChange(item.options!.filter((x) => n.has(x)).join("|"));
    };
    return (
      <div className="en">
        <div className="mb-3 flex items-start">
          <Badge>{item.label}</Badge>
          <p className="text-[1.05rem] font-semibold leading-snug">{item.prompt}</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:pl-10">
          {item.options!.map((o) => {
            const on = sel.has(o);
            return (
              <label
                key={o}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border-[1.5px] px-3 py-2.5 transition ${
                  on ? "border-primary bg-bg2 font-bold" : "border-line bg-white hover:border-lilac hover:bg-bg"
                }`}
              >
                <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(o)} />
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                    on ? "border-primary bg-primary text-white" : "border-lilac bg-white"
                  }`}
                >
                  {on && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  )}
                </span>
                <span className="text-lg">{o}</span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  if (item.kind === "select") {
    return (
      <div className="en flex items-start">
        <Badge>{item.label}</Badge>
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[1.05rem] font-semibold leading-snug">{item.prompt}</p>
          <Select item={item} value={value} onChange={onChange} />
        </div>
      </div>
    );
  }

  // text
  const hasBlank = item.prompt.includes("____");
  return (
    <div className="en">
      {item.heading && <p className="mb-3 mt-1 text-sm font-extrabold uppercase tracking-wide text-primary-dark">{item.heading}</p>}
      <div className="flex items-start">
        <Badge>{item.label}</Badge>
        <div className="min-w-0 flex-1">
          {item.chips ? (
            <div className="mb-3 flex flex-wrap gap-2">
              {item.prompt.split(" / ").map((w, i) => (
                <span key={i} className="rounded-lg border border-lilac bg-bg2 px-3 py-1 text-[1.05rem] font-bold text-primary-dark">
                  {w}
                </span>
              ))}
            </div>
          ) : hasBlank ? (
            <p className="text-[1.05rem] font-semibold leading-[2.6rem]">
              <Blanked prompt={item.prompt} render={() => <InlineInput item={item} value={value} onChange={onChange} />} />
            </p>
          ) : (
            <p className="mb-3 text-[1.05rem] font-semibold leading-snug">{item.prompt}</p>
          )}
          {!hasBlank && (
            <input
              {...textProps}
              className="field en w-full"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Type your answer here"
              aria-label={`Answer ${item.label}`}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function QuestionView({ q, index, answers, onChange }: Props) {
  const isVocab = q.id === "q-vocab";
  return (
    <section className="card p-5 sm:p-8" aria-labelledby={`q-title-${index}`}>
      <header className="mb-5 flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl font-extrabold text-white">{index + 1}</div>
        <div className="min-w-0">
          <h2 id={`q-title-${index}`} className="en text-2xl font-extrabold leading-tight">
            {q.title}
          </h2>
          <p className="en mt-1 text-[1.02rem] text-muted">{q.instruction}</p>
          {q.instructionAr && (
            <p dir="rtl" lang="ar" className="ar mt-1 w-fit text-[0.98rem] text-muted">
              {q.instructionAr}
            </p>
          )}
        </div>
      </header>

      {q.passage && (
        <div className="en mb-6 space-y-3 rounded-2xl border border-line bg-bg2/70 p-4 text-[1.05rem] leading-relaxed sm:p-5">
          {q.passage.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      )}

      {q.dialogue && (
        <div className="en mb-6 space-y-3 rounded-2xl border border-line bg-bg2/70 p-4 sm:p-5">
          {q.dialogue.map((d, i) => (
            <div key={i} className="flex gap-3">
              <span
                className={`mt-1 h-fit shrink-0 rounded-full px-3 py-0.5 text-sm font-extrabold ${
                  d.who === "Dana" ? "bg-yellow/60 text-ink" : "bg-teal/50 text-ink"
                }`}
              >
                {d.who}
              </span>
              <p className="text-[1.05rem] leading-[2.6rem]">
                {d.text.split(/(\{\d\})/).map((part, k) => {
                  const m = part.match(/^\{(\d)\}$/);
                  if (!m) return <Fragment key={k}>{part}</Fragment>;
                  const item = q.items.find((it) => it.label === m[1])!;
                  return (
                    <span key={k} className="whitespace-nowrap">
                      <sup className="mr-0.5 font-extrabold text-primary-dark">{item.label}</sup>
                      <Select item={item} value={answers[item.id] ?? ""} onChange={(v) => onChange(item.id, v)} />
                    </span>
                  );
                })}
              </p>
            </div>
          ))}
        </div>
      )}

      {!q.dialogue && (
        <div className={isVocab ? "grid gap-3 lg:grid-cols-2" : "space-y-6"}>
          {q.items.map((item) => (
            <ItemView key={item.id} item={item} value={answers[item.id] ?? ""} onChange={(v) => onChange(item.id, v)} />
          ))}
        </div>
      )}
    </section>
  );
}

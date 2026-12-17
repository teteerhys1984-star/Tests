import type { ReactNode } from "react";
import type { AnswerValue, Branch, ContextBlock, Field, FieldsBranch, McqBranch, PickBranch } from "../data/types";
import { LETTERS, tokenize } from "../lib/scoring";
import { cn } from "../utils/cn";

/* ───────────── عرض النص/المقتطف ───────────── */
export function ContextView({ ctx, hideLines }: { ctx: ContextBlock; hideLines?: boolean }) {
  const label =
    ctx.kind === "practice" ? "جملة تدريبية" : ctx.kind === "poem" ? "مقتطف شعري" : "مقتطف من النص";
  return (
    <figure
      className={cn(
        "my-3 rounded-2xl border-2 px-4 py-3",
        ctx.kind === "practice"
          ? "border-dashed border-violet-300 bg-violet-50/70"
          : "border-amber-300 bg-amber-50"
      )}
    >
      <div className="mb-1 flex items-center gap-2 text-xs font-bold text-slate-500">
        <span
          className={cn(
            "rounded-full px-2 py-0.5",
            ctx.kind === "practice" ? "bg-violet-200 text-violet-900" : "bg-amber-200 text-amber-900"
          )}
        >
          {label}
        </span>
      </div>
      {!hideLines && <div
        className={cn(
          "text-slate-900",
          ctx.kind === "poem" ? "space-y-0 text-center text-xl sm:text-2xl" : "text-xl sm:text-2xl"
        )}
        style={{ lineHeight: 2.3 }}
      >
        {ctx.lines.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>}
      <figcaption className="mt-1 text-xs leading-6 text-slate-500">{ctx.caption}</figcaption>
    </figure>
  );
}

/* ───────────── اختيار من متعدد A-D ───────────── */
function McqInput({
  b,
  value,
  onChange,
}: {
  b: McqBranch;
  value: number | null;
  onChange: (v: number) => void;
}) {
  return (
    <div role="radiogroup" aria-label="الخيارات" className="mt-3 grid gap-2.5">
      {b.options.map((o, i) => {
        const on = value === i;
        return (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(i)}
            className={cn(
              "flex w-full items-center gap-3 rounded-2xl border-2 px-3 py-3 text-right transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
              on
                ? "border-indigo-500 bg-indigo-50 shadow-sm"
                : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/40"
            )}
          >
            <span
              dir="ltr"
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base font-extrabold",
                on ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"
              )}
            >
              {LETTERS[i]}
            </span>
            <span className="text-lg leading-9 text-slate-900 sm:text-xl">{o}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ───────────── قوائم منسدلة وأحرف ───────────── */
function SelectField({
  f,
  value,
  onChange,
  block,
}: {
  f: Field;
  value: string;
  onChange: (v: string) => void;
  block: boolean;
}) {
  return (
    <select
      aria-label={f.label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "rounded-xl border-2 bg-yellow-50 px-3 py-2 text-base font-semibold text-slate-900 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:text-lg",
        value ? "border-indigo-400" : "border-amber-300",
        block ? "my-1.5 block w-full" : "mx-1 inline-block min-w-[7rem] max-w-full align-middle"
      )}
    >
      <option value="">— اختاري —</option>
      {f.options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

function TileChips({
  f,
  value,
  onChange,
}: {
  f: Field;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={f.label}>
      {f.label && <span className="text-sm font-bold text-slate-600">{f.label}:</span>}
      {f.options.map((o) => {
        const on = value === o;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o)}
            className={cn(
              "h-12 min-w-12 rounded-xl border-2 px-3 text-2xl font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
              on
                ? "border-indigo-500 bg-indigo-600 text-white shadow"
                : "border-slate-200 bg-white text-slate-800 hover:border-indigo-300"
            )}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

function Blank({ value }: { value: string }) {
  return (
    <span
      className={cn(
        "mx-0.5 inline-flex h-10 min-w-10 items-center justify-center rounded-lg border-2 border-dashed px-1 align-middle text-2xl font-bold",
        value ? "border-indigo-400 bg-indigo-50 text-indigo-800" : "border-amber-400 bg-amber-50 text-amber-500"
      )}
    >
      {value || "؟"}
    </span>
  );
}

function FieldsInput({
  b,
  value,
  onChange,
}: {
  b: FieldsBranch;
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const set = (i: number, v: string) => {
    const next = b.fields.map((_, k) => value[k] ?? "");
    next[i] = v;
    onChange(next);
  };
  const val = (i: number) => value[i] ?? "";

  if (b.template) {
    const lines = b.template.split("\n");
    const tileFields = b.fields.map((f, i) => ({ f, i })).filter((x) => x.f.ui === "tiles");
    return (
      <div className="mt-3">
        <div
          className="rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-lg text-slate-900 sm:text-xl"
          style={{ lineHeight: 2.6 }}
        >
          {lines.map((line, li) => (
            <div key={li} className="whitespace-pre-wrap">
              {line.split(/(\{\d+\})/).map((part, pi): ReactNode => {
                const m = part.match(/^\{(\d+)\}$/);
                if (!m) return <span key={pi}>{part}</span>;
                const idx = Number(m[1]) - 1;
                const f = b.fields[idx];
                if (!f) return null;
                if (f.ui === "tiles") return <Blank key={pi} value={val(idx)} />;
                const long = f.options.some((o) => o.length > 16);
                return (
                  <SelectField
                    key={pi}
                    f={f}
                    value={val(idx)}
                    onChange={(v) => set(idx, v)}
                    block={long}
                  />
                );
              })}
            </div>
          ))}
        </div>
        {tileFields.length > 0 && (
          <div className="mt-3 space-y-2">
            {tileFields.map(({ f, i }) => (
              <TileChips key={i} f={f} value={val(i)} onChange={(v) => set(i, v)} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mt-3 grid gap-2.5">
      {b.fields.map((f, i) => (
        <div
          key={i}
          className="flex flex-col gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-3 py-2.5 sm:flex-row sm:items-center sm:gap-3"
        >
          <span className="shrink-0 text-lg font-bold text-slate-800 sm:w-44 sm:text-xl">{f.label}</span>
          {f.ui === "tiles" ? (
            <TileChips f={{ ...f, label: "" }} value={val(i)} onChange={(v) => set(i, v)} />
          ) : (
            <div className="flex-1">
              <SelectField f={f} value={val(i)} onChange={(v) => set(i, v)} block />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ───────────── استخراج كلمات من نص ───────────── */
function PickInput({
  b,
  value,
  onChange,
}: {
  b: PickBranch;
  value: number[];
  onChange: (v: number[]) => void;
}) {
  const toks = tokenize(b.lines);
  const toggle = (i: number) =>
    onChange(value.includes(i) ? value.filter((x) => x !== i) : [...value, i].sort((a, c) => a - c));
  const byLine: { i: number; text: string }[][] = b.lines.map(() => []);
  toks.forEach((t, i) => byLine[t.line].push({ i, text: t.text }));
  return (
    <div className="mt-3 rounded-2xl border-2 border-slate-200 bg-white p-3">
      <p className="mb-2 text-xs font-semibold text-slate-500">
        اضغطي على الكلمة لاختيارها، واضغطي عليها مرة أخرى لإلغاء الاختيار.
      </p>
      <div className="space-y-1">
        {byLine.map((line, li) => (
          <div key={li} className="flex flex-wrap gap-x-1.5 gap-y-1.5">
            {line.map(({ i, text }) => {
              const on = value.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(i)}
                  className={cn(
                    "rounded-xl border-2 px-2.5 py-1 text-xl transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:text-2xl",
                    on
                      ? "border-indigo-500 bg-indigo-600 text-white shadow"
                      : "border-transparent bg-slate-50 text-slate-900 hover:border-indigo-300 hover:bg-indigo-50"
                  )}
                  style={{ lineHeight: 2 }}
                >
                  {text}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs font-bold text-slate-500">عدد الكلمات المختارة: {value.length}</p>
    </div>
  );
}

/* ───────────── مدخل الفرع الموحّد ───────────── */
export function BranchInput({
  b,
  value,
  onChange,
}: {
  b: Branch;
  value: AnswerValue | undefined;
  onChange: (v: AnswerValue) => void;
}) {
  if (b.kind === "mcq")
    return <McqInput b={b} value={typeof value === "number" ? value : null} onChange={onChange} />;
  if (b.kind === "fields")
    return (
      <FieldsInput b={b} value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} />
    );
  return (
    <PickInput b={b} value={Array.isArray(value) ? (value as number[]) : []} onChange={onChange} />
  );
}

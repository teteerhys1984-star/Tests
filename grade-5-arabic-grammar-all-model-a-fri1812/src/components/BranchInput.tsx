import type { AnswerValue, Branch } from "../data/types";
import { tokenize } from "../lib/grade";
import { cn } from "../utils/cn";
import { IconCheck } from "./Icons";

interface Props {
  b: Branch;
  value: AnswerValue | undefined;
  onChange: (v: AnswerValue) => void;
}

const selectCls = (filled: boolean) =>
  cn(
    "font-naskh w-full rounded-xl border-2 bg-white px-3 py-1.5 text-lg text-indigo-950 transition-colors",
    "focus:border-violet-500",
    filled ? "border-violet-400 bg-violet-50" : "border-slate-200"
  );

export function BranchInput({ b, value, onChange }: Props) {
  switch (b.type) {
    case "mcq": {
      return (
        <div role="radiogroup" aria-label={b.prompt} className="grid gap-2">
          {b.options.map((o) => {
            const on = value === o;
            return (
              <button
                key={o}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onChange(on ? null : o)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-2 text-right transition-all active:scale-[0.99]",
                  on ? "border-violet-500 bg-violet-100 shadow-sm" : "border-slate-200 bg-white hover:border-violet-300"
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2",
                    on ? "border-violet-600 bg-violet-600 text-white" : "border-slate-300"
                  )}
                >
                  {on && <IconCheck width={14} height={14} strokeWidth={3} />}
                </span>
                <span className="font-naskh text-lg text-indigo-950 sm:text-xl">{o}</span>
              </button>
            );
          })}
        </div>
      );
    }

    case "select": {
      const v = typeof value === "string" ? value : "";
      return (
        <select
          aria-label={b.prompt}
          value={v}
          onChange={(e) => onChange(e.target.value || null)}
          className={selectCls(!!v)}
        >
          <option value="">اختاري الإجابة…</option>
          {b.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
    }

    case "fields": {
      const arr: (string | null)[] = Array.isArray(value) ? (value as (string | null)[]) : [];
      const set = (i: number, v: string) => {
        const next = b.fields.map((_, k) => arr[k] ?? null);
        next[i] = v || null;
        onChange(next);
      };
      return (
        <div className="divide-y divide-indigo-100 overflow-hidden rounded-2xl border-2 border-indigo-100 bg-white">
          {b.fields.map((f, i) => (
            <div
              key={f.label + i}
              className="grid gap-1.5 px-3 py-2.5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-center sm:gap-4"
            >
              <label
                htmlFor={`${b.id}-f${i}`}
                className={cn(
                  "text-indigo-900",
                  b.variant === "irab" ? "text-sm font-bold" : "font-naskh text-lg sm:text-xl"
                )}
              >
                {f.label}
                {b.variant === "irab" && " :"}
              </label>
              <select
                id={`${b.id}-f${i}`}
                value={arr[i] ?? ""}
                onChange={(e) => set(i, e.target.value)}
                className={selectCls(!!arr[i])}
              >
                <option value="">اختاري…</option>
                {f.options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      );
    }

    case "pick": {
      const toks = tokenize(b.text);
      const sel: number[] = Array.isArray(value) ? (value as number[]) : [];
      const toggle = (i: number) => {
        if (b.multi) onChange(sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i]);
        else onChange(sel.includes(i) ? [] : [i]);
      };
      return (
        <div>
          <div className="flex flex-wrap justify-center gap-2 rounded-2xl border-2 border-indigo-100 bg-white p-3">
            {toks.map((t, i) => {
              const on = sel.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(i)}
                  className={cn(
                    "font-naskh rounded-xl border-2 px-3 py-0.5 text-xl transition-all active:scale-95 sm:text-2xl",
                    on
                      ? "border-amber-400 bg-amber-100 text-amber-950 shadow-sm"
                      : "border-transparent bg-slate-50 text-indigo-950 hover:border-violet-300"
                  )}
                >
                  {t}
                </button>
              );
            })}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {b.multi ? "يمكنك اختيار أكثر من كلمة، وللإلغاء اضغطي على الكلمة مرة أخرى." : "اضغطي على الكلمة لاختيارها، وللإلغاء اضغطي عليها مرة أخرى."}
          </p>
        </div>
      );
    }

    case "order": {
      const chosen: string[] = Array.isArray(value) ? (value as string[]) : [];
      const pool = b.pieces.filter((p) => !chosen.includes(p));
      return (
        <div className="space-y-3">
          <div className="min-h-[3.5rem] rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50/60 p-2">
            {chosen.length === 0 ? (
              <p className="px-2 py-2 text-sm text-slate-500">اضغطي على الأجزاء بالترتيب الصحيح لتظهر هنا.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {chosen.map((p, i) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onChange(chosen.filter((x) => x !== p))}
                    title="اضغطي لإزالة هذا الجزء"
                    className="font-naskh flex items-center gap-2 rounded-xl border-2 border-violet-500 bg-white px-3 py-0.5 text-lg text-indigo-950 shadow-sm active:scale-95"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white">
                      {i + 1}
                    </span>
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {pool.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onChange([...chosen, p])}
                className="font-naskh rounded-xl border-2 border-slate-200 bg-white px-3 py-0.5 text-lg text-indigo-950 hover:border-violet-300 active:scale-95"
              >
                {p}
              </button>
            ))}
          </div>
          {chosen.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="text-sm font-bold text-violet-700 underline underline-offset-4"
            >
              إعادة الترتيب من البداية
            </button>
          )}
        </div>
      );
    }
  }
}

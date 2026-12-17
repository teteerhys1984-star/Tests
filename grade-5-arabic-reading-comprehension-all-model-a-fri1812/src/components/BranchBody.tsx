import type { ReactNode } from "react";
import type { Blank, Branch, BranchResult, Line, Seg } from "../lib/types";
import { modelFor } from "../lib/render";

export type Mode = "answer" | "review" | "model";

interface Props {
  lines: Line[];
  blanks: Blank[];
  idPrefix: string;
  mode: Mode;
  values?: string[];
  onChange?: (i: number, v: string) => void;
  result?: BranchResult;
  branch?: Branch;
}

const isLong = (bl: Blank) => Math.max(...(bl.options ?? [""]).map((o) => o.length)) > 24;

export function BranchBody({ lines, blanks, idPrefix, mode, values = [], onChange, result, branch }: Props) {
  const renderBlank = (i: number): ReactNode => {
    const bl = blanks[i];
    const val = values[i] ?? "";
    const id = `${idPrefix}-${i}`;

    if (mode === "answer") {
      if (bl.kind === "text") {
        return (
          <input
            id={id}
            type="text"
            value={val}
            onChange={(e) => onChange?.(i, e.target.value)}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            dir="rtl"
            aria-label={`الكلمة الناقصة ${i + 1}`}
            placeholder="…………"
            className={`mx-1 inline-block w-[7.5rem] rounded-xl border-2 border-dashed px-2 py-1 text-center text-base text-violet-900 outline-none transition placeholder:text-violet-300 focus:border-violet-500 focus:bg-white sm:w-36 ${
              val.trim() ? "border-violet-400 bg-white" : "border-violet-200 bg-violet-50/60"
            }`}
          />
        );
      }
      if (bl.kind === "radio") {
        return (
          <div role="radiogroup" className="my-2 grid gap-2">
            {bl.options!.map((o, k) => {
              const sel = val === o;
              return (
                <label
                  key={k}
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 px-3 py-2.5 text-[0.98rem] leading-7 transition ${
                    sel ? "border-violet-500 bg-violet-50 text-violet-950" : "border-violet-100 bg-white text-slate-700 hover:border-violet-300"
                  }`}
                >
                  <input type="radio" name={id} checked={sel} onChange={() => onChange?.(i, o)} className="peer sr-only" />
                  <span
                    className={`mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      sel ? "border-violet-600" : "border-violet-300"
                    }`}
                  >
                    {sel && <span className="h-2.5 w-2.5 rounded-full bg-violet-600" />}
                  </span>
                  <span className="min-w-0 flex-1">{o}</span>
                </label>
              );
            })}
          </div>
        );
      }
      const long = isLong(bl);
      return (
        <select
          id={id}
          value={val}
          onChange={(e) => onChange?.(i, e.target.value)}
          aria-label={`الفراغ ${i + 1}`}
          className={`rounded-xl border-2 px-3 py-1.5 text-base text-violet-900 outline-none transition focus:border-violet-500 ${
            long ? "my-1.5 block w-full" : "mx-1 inline-block min-w-[8.5rem] max-w-full"
          } ${val ? "border-violet-400 bg-white" : "border-violet-200 bg-violet-50/60"}`}
        >
          <option value="">اختاري…</option>
          {bl.options!.map((o, k) => (
            <option key={k} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
    }

    if (mode === "review") {
      const pr = result?.perBlank[i];
      const st = pr?.state ?? "empty";
      const cls =
        st === "correct"
          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
          : st === "wrong"
            ? "border-rose-300 bg-rose-50 text-rose-800"
            : "border-amber-300 bg-amber-50 text-amber-800";
      const model = branch ? modelFor(branch, i) : bl.answers.join(" / ");
      return (
        <span className="mx-1 inline-flex flex-wrap items-center gap-1 align-middle">
          <span className={`inline-block max-w-full rounded-xl border-2 px-2.5 py-0.5 text-[0.95rem] font-bold leading-7 ${cls}`}>
            {st === "empty" ? "لم تُجب" : <span className={st === "wrong" ? "line-through decoration-rose-400" : ""}>{val}</span>}
            <span className="mr-1">{st === "correct" ? "✓" : st === "wrong" ? "✗" : ""}</span>
          </span>
          {st !== "correct" && (
            <span className="inline-block rounded-xl border-2 border-emerald-200 bg-white px-2.5 py-0.5 text-[0.95rem] font-bold leading-7 text-emerald-700">
              {model}
            </span>
          )}
        </span>
      );
    }

    // model
    return (
      <span className="mx-1 inline-block rounded-xl border-2 border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[0.95rem] font-bold leading-7 text-emerald-800">
        {bl.group ? modelFor({ blanks } as Branch, i) : bl.answers[0]}
      </span>
    );
  };

  const segs = (s: Seg[]) =>
    s.map((x, k) => (typeof x === "string" ? <span key={k}>{x}</span> : <span key={k}>{renderBlank(x.b)}</span>));

  const out: ReactNode[] = [];
  let poem: Line[] = [];
  const flush = (key: number) => {
    if (!poem.length) return;
    const p = poem;
    poem = [];
    out.push(
      <div key={`poem-${key}`} className="poem my-3 rounded-2xl border border-pink-200/80 bg-gradient-to-b from-[#fff8fb] to-[#fdf2f8] px-3 py-4 sm:px-6">
        {p.map((l, k) =>
          l.t === "v" ? (
            <div key={k} className="flex flex-wrap items-baseline justify-center gap-x-10 gap-y-1 py-1.5 text-center text-[1.08rem] font-semibold leading-[2.5] text-fuchsia-950">
              <span>{segs(l.h[0])}</span>
              <span>{segs(l.h[1])}</span>
            </div>
          ) : null,
        )}
      </div>,
    );
  };
  lines.forEach((l, k) => {
    if (l.t === "v") {
      poem.push(l);
      return;
    }
    flush(k);
    out.push(
      <div key={k} className="text-[1.04rem] leading-[2.5] text-slate-800">
        {segs(l.segs)}
      </div>,
    );
  });
  flush(999);
  return <div>{out}</div>;
}

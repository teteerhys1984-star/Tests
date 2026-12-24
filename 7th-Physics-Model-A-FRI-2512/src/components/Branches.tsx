import { Fragment } from "react";
import type { Branch, StudentAnswer } from "../data/types";
import { Rich, iso, plain } from "../lib/math";
import { Figure, DrawBoard } from "./figures";
import { CalcWorkspace } from "./Pad";
import { playTap } from "../lib/sound";

export const LETTERS = ["أ", "ب", "ج"];
const OPT_LETTERS = ["أ", "ب", "ج", "د", "هـ"];

export function blankAnswer(b: Branch): StudentAnswer {
  switch (b.type) {
    case "mcq": return { k: "mcq", v: -1 };
    case "tf": return { k: "tf", v: undefined as unknown as boolean };
    case "blanks": return { k: "blanks", v: b.blanks.map(() => null) };
    case "select": return { k: "select", v: b.items.map(() => null) };
    case "calc": return { k: "calc", rows: ["", "", "", ""] };
    case "draw": return { k: "draw", rows: ["", "", "", ""], dir: null, len: 0 };
  }
}

interface Props { b: Branch; ans?: StudentAnswer; onChange: (a: StudentAnswer) => void; letter: string; qn: number }

export function BranchView({ b, ans, onChange, letter, qn }: Props) {
  const a = ans ?? blankAnswer(b);
  const hasPad = b.type === "calc" || b.type === "draw";
  return (
    <section className="card rise p-4 sm:p-6" aria-labelledby={`${b.id}-t`} data-branch={b.id}>
      <div className="mb-3 flex items-start gap-3">
        <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-ink text-base font-bold text-white" aria-hidden>{letter}</span>
        <h3 id={`${b.id}-t`} className="pt-0.5 text-[17px] font-semibold leading-8 sm:text-lg">
          <span className="sr-only">السؤال {qn} الفرع {letter}: </span>
          <Rich text={b.prompt} />
        </h3>
      </div>

      <div className={hasPad ? "grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start" : ""}>
        <div className="min-w-0">
          {b.fig && <div className="mb-4 rounded-2xl border border-line bg-white p-2 sm:p-3"><Figure spec={b.fig} /></div>}
          {b.type === "mcq" && <Mcq b={b} a={a as Extract<StudentAnswer, { k: "mcq" }>} onChange={onChange} />}
          {b.type === "tf" && <Tf a={a as Extract<StudentAnswer, { k: "tf" }>} onChange={onChange} />}
          {b.type === "blanks" && <Blanks b={b} a={a as Extract<StudentAnswer, { k: "blanks" }>} onChange={onChange} />}
          {b.type === "select" && <SelectItems b={b} a={a as Extract<StudentAnswer, { k: "select" }>} onChange={onChange} />}
          {b.type === "draw" && <DrawControls b={b} a={a as Extract<StudentAnswer, { k: "draw" }>} onChange={onChange} />}
        </div>
        {b.type === "calc" && (
          <CalcWorkspace id={b.id} kind={b.pad} rows={(a as Extract<StudentAnswer, { k: "calc" }>).rows} onChange={(rows) => onChange({ k: "calc", rows })} />
        )}
        {b.type === "draw" && (
          <CalcWorkspace id={b.id} kind={b.pad} hide={[2]} rows={(a as Extract<StudentAnswer, { k: "draw" }>).rows} onChange={(rows) => onChange({ ...(a as Extract<StudentAnswer, { k: "draw" }>), rows })} />
        )}
      </div>
    </section>
  );
}

function Mcq({ b, a, onChange }: { b: Extract<Branch, { type: "mcq" }>; a: Extract<StudentAnswer, { k: "mcq" }>; onChange: (a: StudentAnswer) => void }) {
  return (
    <div role="radiogroup" className="grid gap-2.5" aria-label="الخيارات">
      {b.options.map((o, i) => (
        <button key={i} type="button" role="radio" aria-checked={a.v === i} className="opt" onClick={() => { playTap(); onChange({ k: "mcq", v: i }); }}>
          <span className="dot" />
          <span className="flex-none text-sm font-bold text-muted">{OPT_LETTERS[i]}</span>
          <span className="min-w-0 flex-1 leading-7"><Rich text={o} /></span>
        </button>
      ))}
    </div>
  );
}

function Tf({ a, onChange }: { a: Extract<StudentAnswer, { k: "tf" }>; onChange: (a: StudentAnswer) => void }) {
  return (
    <div role="radiogroup" className="grid max-w-md grid-cols-2 gap-3" aria-label="صح أم خطأ">
      {[{ v: true, t: "صح" }, { v: false, t: "خطأ" }].map((o) => (
        <button key={o.t} type="button" role="radio" aria-checked={a.v === o.v} className="opt justify-center text-lg font-bold" onClick={() => { playTap(); onChange({ k: "tf", v: o.v }); }}>
          {o.t}
        </button>
      ))}
    </div>
  );
}

function Blanks({ b, a, onChange }: { b: Extract<Branch, { type: "blanks" }>; a: Extract<StudentAnswer, { k: "blanks" }>; onChange: (a: StudentAnswer) => void }) {
  return (
    <div className="rounded-2xl bg-paper/70 p-4 text-[17px] leading-[3.1]">
      {b.segments.map((seg, i) => (
        <Fragment key={i}>
          <Rich text={seg} />
          {i < b.blanks.length && (
            <select
              className={`sel sel-inline ${a.v[i] != null ? "filled" : ""}`}
              aria-label={`الفراغ رقم ${i + 1}`}
              value={a.v[i] ?? ""}
              onChange={(e) => { const v = [...a.v]; v[i] = e.target.value === "" ? null : Number(e.target.value); onChange({ k: "blanks", v }); }}
            >
              <option value="">اختر ({i + 1})</option>
              {b.blanks[i].map((o, j) => <option key={j} value={j}>{iso(plain(o))}</option>)}
            </select>
          )}
        </Fragment>
      ))}
    </div>
  );
}

function SelectItems({ b, a, onChange }: { b: Extract<Branch, { type: "select" }>; a: Extract<StudentAnswer, { k: "select" }>; onChange: (a: StudentAnswer) => void }) {
  return (
    <ul className="grid gap-2.5">
      {b.items.map((it, i) => {
        const opts = it.options ?? b.options!;
        return (
          <li key={i} className="grid items-center gap-2 rounded-2xl border border-line bg-white p-3 sm:grid-cols-[minmax(0,1fr)_minmax(13rem,18rem)] sm:gap-4">
            <div className="leading-8"><span className="ms-1 me-2 inline-grid h-6 w-6 place-items-center rounded-md bg-brand-50 text-xs font-bold text-brand">{i + 1}</span><Rich text={it.label} /></div>
            <select
              className={`sel w-full ${a.v[i] != null ? "filled" : ""}`}
              aria-label={`البند ${i + 1}`}
              value={a.v[i] ?? ""}
              onChange={(e) => { const v = [...a.v]; v[i] = e.target.value === "" ? null : Number(e.target.value); onChange({ k: "select", v }); }}
            >
              <option value="">— اختر —</option>
              {opts.map((o, j) => <option key={j} value={j}>{iso(plain(o))}</option>)}
            </select>
          </li>
        );
      })}
    </ul>
  );
}

function DrawControls({ b, a, onChange }: { b: Extract<Branch, { type: "draw" }>; a: Extract<StudentAnswer, { k: "draw" }>; onChange: (a: StudentAnswer) => void }) {
  const d = b.draw;
  const set = (p: Partial<Extract<StudentAnswer, { k: "draw" }>>) => onChange({ ...a, ...p });
  return (
    <div>
      <div className="rounded-2xl border border-line bg-white p-2 sm:p-3"><DrawBoard d={d} dir={a.dir} len={a.len} /></div>
      {d.orient === "h" && <p className="mt-2 text-xs text-muted">القوى مرسومة في صفوف منفصلة للوضوح فقط، ونقطة التأثير <bdi dir="ltr">O</bdi> مشتركة بينها. كل مربع في الشبكة يساوي <bdi dir="ltr">1 cm</bdi>.</p>}
      <div className="mt-3 grid gap-3 rounded-2xl bg-paper/70 p-3 sm:grid-cols-2">
        <div>
          <div className="mb-1.5 text-sm font-bold text-muted">جهة السهم</div>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="جهة السهم">
            {([["pos", d.posLabel], ["neg", d.negLabel]] as const).map(([v, t]) => (
              <button key={v} type="button" role="radio" aria-checked={a.dir === v} className="opt justify-center py-2 text-sm font-bold" onClick={() => { playTap(); set({ dir: v }); }}>{t}</button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-1.5 text-sm font-bold text-muted">طول السهم</div>
          <div className="flex items-center gap-2" dir="ltr">
            <button type="button" className="pad-key" aria-label="إنقاص الطول" onClick={() => { playTap(); set({ len: Math.max(0, a.len - 1) }); }}>−</button>
            <div className="min-w-[5.5rem] flex-1 rounded-xl border border-line bg-white py-2 text-center text-lg font-bold" aria-live="polite">{a.len} cm</div>
            <button type="button" className="pad-key" aria-label="زيادة الطول" onClick={() => { playTap(); set({ len: Math.min(d.maxCm, a.len + 1) }); }}>+</button>
          </div>
        </div>
      </div>
    </div>
  );
}

import type { AnswerValue, FracValue, Part, PointValue } from "../lib/types";
import { normNum, parseLin, splitRich } from "../lib/grading";
import { K, RT } from "./Math";

const LETTERS = ["A", "B", "C", "D", "E"];

/**
 * Split an answer label so a trailing math segment (e.g. {{CD =}}) becomes an
 * LTR "lead-in" that sits directly before the input box, keeping the unit on
 * the right of the number:  Arabic-text …  CD = [box] cm
 */
function useLabelParts(label?: string): { arText: string; lead: string | null } {
  if (!label) return { arText: "", lead: null };
  const segs = splitRich(label);
  const hasLead = segs.length > 0 && segs[segs.length - 1].m;
  const lead = hasLead ? segs[segs.length - 1].t : null;
  const arText = (hasLead ? segs.slice(0, -1) : segs)
    .map((s) => (s.m ? `{{${s.t}}}` : s.t))
    .join("")
    .trim();
  return { arText, lead };
}

/* ============ exam-mode inputs (zero feedback about correctness) ============ */
export function PartInput({ part, value, onChange }: { part: Part; value: AnswerValue; onChange: (v: AnswerValue) => void }) {
  switch (part.kind) {
    case "mc":
      return (
        <div className="mc-list" role="radiogroup" aria-label="خيارات">
          {part.options.map((op, i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={value === i}
              className={"mc-opt" + (value === i ? " mc-sel" : "")}
              onClick={() => onChange(i)}
            >
              <span className="mc-letter"><K t={`\\mathrm{${LETTERS[i]}}`} /></span>
              <span className="mc-body"><RT t={op} /></span>
            </button>
          ))}
        </div>
      );
    case "tf":
      return (
        <div className="tf-row">
          <RT t={part.statement} className="tf-statement" />
          <div className="tf-btns">
            <button type="button" className={"tf-btn" + (value === true ? " tf-sel" : "")} onClick={() => onChange(true)}>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden><path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              صح
            </button>
            <button type="button" className={"tf-btn" + (value === false ? " tf-sel" : "")} onClick={() => onChange(false)}>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
              خطأ
            </button>
          </div>
        </div>
      );
    case "num": {
      const { arText, lead } = useLabelParts(part.label);
      return (
        <div className="num-row">
          {arText && <span className="ans-label"><RT t={arText} /></span>}
          <span className="math-run">
            {lead && <K t={lead} />}
            <input
              className="ans-input"
              dir="ltr"
              inputMode="decimal"
              autoComplete="off"
              value={typeof value === "string" ? value : ""}
              onChange={(e) => onChange(normNum(e.target.value))}
              aria-label="إجابة عددية"
            />
            {part.unit && <span className="ans-unit"><K t={part.unit} /></span>}
          </span>
        </div>
      );
    }
    case "frac": {
      const f: FracValue = (value as FracValue) ?? { n: "", d: "" };
      const { arText, lead } = useLabelParts(part.label);
      return (
        <div className="num-row">
          {arText && <span className="ans-label"><RT t={arText} /></span>}
          <span className="math-run">
            {lead && <K t={lead} />}
            <span className="frac-input">
              <input className="ans-input frac-n" dir="ltr" inputMode="decimal" autoComplete="off" placeholder="البسط"
                value={f.n} onChange={(e) => onChange({ n: normNum(e.target.value), d: f.d })} aria-label="البسط" />
              <span className="frac-bar" />
              <input className="ans-input frac-d" dir="ltr" inputMode="decimal" autoComplete="off" placeholder="المقام"
                value={f.d} onChange={(e) => onChange({ n: f.n, d: normNum(e.target.value) })} aria-label="المقام" />
            </span>
          </span>
        </div>
      );
    }
    case "lin": {
      const { arText, lead } = useLabelParts(part.label);
      return (
        <div className="num-row">
          {arText && <span className="ans-label"><RT t={arText} /></span>}
          <span className="math-run">
            {lead && <K t={lead} />}
            <input
              className="ans-input ans-wide"
              dir="ltr"
              autoComplete="off"
              placeholder="بدلالة x"
              value={typeof value === "string" ? value : ""}
              onChange={(e) => onChange(normNum(e.target.value).toLowerCase())}
              aria-label="عبارة جبرية"
            />
          </span>
        </div>
      );
    }
    case "order": {
      const seq: number[] = Array.isArray(value) ? (value as number[]) : [];
      const pool = part.items.map((_, i) => i).filter((i) => !seq.includes(i));
      return (
        <div className="order-wrap">
          <div className="order-slots">
            {part.items.map((_, pos) => (
              <div key={pos} className="order-slot">
                <span className="order-pos"><K t={String(pos + 1)} /></span>
                {seq[pos] !== undefined ? (
                  <button type="button" className="order-chip order-placed" onClick={() => onChange(seq.filter((_, j) => j !== pos))} title="إزالة">
                    <RT t={part.items[seq[pos]]} />
                  </button>
                ) : (
                  <span className="order-empty">…</span>
                )}
              </div>
            ))}
          </div>
          <div className="order-pool">
            {pool.map((i) => (
              <button key={i} type="button" className="order-chip" onClick={() => onChange([...seq, i])}>
                <RT t={part.items[i]} />
              </button>
            ))}
            {pool.length === 0 && <span className="order-hint">انقر عنصراً في الترتيب لإزالته</span>}
          </div>
        </div>
      );
    }
    case "plot":
      return null; // rendered through the interactive coordinate figure
  }
}

/* ============ readable displays (results / teacher) ============ */
export function fracTex(v: number): string {
  for (let d = 1; d <= 1000; d++) {
    const n = Math.round(v * d);
    if (Math.abs(n / d - v) < 1e-9) {
      if (d === 1) return String(n);
      return `\\frac{${n}}{${d}}`;
    }
  }
  return String(v);
}
export function linTex(a: number, b: number): string {
  const ax = a === 0 ? "" : a === 1 ? "x" : a === -1 ? "-x" : `${a}x`;
  if (b === 0) return ax || "0";
  if (!ax) return String(b);
  return `${ax} ${b > 0 ? "+" : "-"} ${Math.abs(b)}`;
}

export function StudentAnswer({ part, value }: { part: Part; value: AnswerValue }) {
  if (value === null || value === undefined) return <span className="muted">لم يُجب</span>;
  switch (part.kind) {
    case "mc":
      return typeof value === "number" ? (
        <span className="inline-ans"><K t={`\\mathrm{${LETTERS[value]}}`} /> <RT t={part.options[value]} /></span>
      ) : <span className="muted">لم يُجب</span>;
    case "tf":
      return <span>{value === true ? "صح" : value === false ? "خطأ" : "لم يُجب"}</span>;
    case "num": {
      const s = typeof value === "string" ? value.trim() : "";
      return s ? <K t={s} /> : <span className="muted">لم يُجب</span>;
    }
    case "frac": {
      const f = value as FracValue;
      if (!f.n && !f.d) return <span className="muted">لم يُجب</span>;
      return <K t={`\\frac{${f.n || "?"}}{${f.d || "?"}}`} />;
    }
    case "lin": {
      const s = typeof value === "string" ? value.trim() : "";
      if (!s) return <span className="muted">لم يُجب</span>;
      const p = parseLin(s);
      return p ? <K t={s} /> : <code dir="ltr" className="raw-ans">{s}</code>;
    }
    case "order": {
      const seq = value as number[];
      if (!seq.length) return <span className="muted">لم يُجب</span>;
      return (
        <span className="inline-ans seq">
          {seq.map((idx, i) => (
            <span key={i} className="seq-item"><RT t={part.items[idx]} />{i < seq.length - 1 && <K t="<" />}</span>
          ))}
        </span>
      );
    }
    case "plot": {
      const p = value as PointValue;
      return <K t={`(${p.x},${p.y})`} />;
    }
  }
}

export function CorrectAnswer({ part }: { part: Part }) {
  switch (part.kind) {
    case "mc":
      return (
        <span className="inline-ans"><K t={`\\mathrm{${LETTERS[part.correct]}}`} /> <RT t={part.options[part.correct]} /></span>
      );
    case "tf":
      return <span>{part.correct ? "صح" : "خطأ"}</span>;
    case "num":
      return <K t={`${part.expected}${part.unit ? "\\ " + part.unit : ""}`} />;
    case "frac":
      return <K t={fracTex(part.expected)} />;
    case "lin":
      return <K t={linTex(part.a, part.b)} />;
    case "order":
      return (
        <span className="inline-ans seq">
          {part.correctOrder.map((idx, i) => (
            <span key={i} className="seq-item"><RT t={part.items[idx]} />{i < part.correctOrder.length - 1 && <K t="<" />}</span>
          ))}
        </span>
      );
    case "plot":
      return <K t={`(${part.x},${part.y})`} />;
  }
}

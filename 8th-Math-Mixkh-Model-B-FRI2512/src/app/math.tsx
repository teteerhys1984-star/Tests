"use client";
import katex from "katex";
import { useRef, useState } from "react";
import { ChevronDown, Delete, Sigma, Undo2, X } from "lucide-react";
import { plainToTex } from "@/lib/mathtex";
import { PROOF_FIELDS, SEP, TF, type Part } from "@/lib/exam";

/* ───────── عرض الرياضيات (معزول LTR) ───────── */
export function MathText({ tex }: { tex: string }) {
  let html: string;
  try {
    html = katex.renderToString(tex, { strict: "ignore", throwOnError: false, maxSize: 8 });
  } catch {
    html = "";
  }
  return <bdi dir="ltr" className="math" dangerouslySetInnerHTML={{ __html: html }} />;
}
/** نص عربي تتخلله صيغ LaTeX بين علامتي @ */
export function Text({ s }: { s: string }) {
  return <>{s.split("@").map((v, j) => (j % 2 ? <MathText key={j} tex={v} /> : <span key={j}>{v}</span>))}</>;
}
/** معاينة ما يكتبه الطالب (صيغة بسيطة) */
export function Preview({ s }: { s: string }) {
  if (!s.trim()) return <div className="preview" />;
  return (
    <div className="preview" dir={/[ء-ي]/.test(s) ? "rtl" : "ltr"}>
      {s.split("\n").map((line, k) => (
        <div key={k}>
          {line.split(/([ء-يً-ْ،؛؟]+(?: [ء-يً-ْ،؛؟]+)*)/).map((v, i) => (i % 2 ? v : v ? <MathText key={i} tex={plainToTex(v)} /> : null))}
        </div>
      ))}
    </div>
  );
}

/* ───────── لوحة الكتابة الرياضية ───────── */
type Row = [string, string[]];
const L = (s: string) => s.split(" ");
const PROFILES: Record<"alg" | "geo", Row[]> = {
  alg: [
    ["رموز", L("x y a b √() ^() / ≤ ≥")],
    ["عمليات", L("= + − × ÷ ( ) [ ] .")],
    ["أرقام", L("0 1 2 3 4 5 6 7 8 9 ⌫ ↶")],
  ],
  geo: [
    ["نقاط", L("A B C D E F I J K M N O P S T")],
    ["هندسة", L("∠ ∥ ⊥ ≅ ∈ [ ] ° ' cm")],
    ["رموز", L("x √() ^() / = ≤ ≥ ( )")],
    ["أرقام", L("0 1 2 3 4 5 6 7 8 9 . + − × ÷ ⌫ ↶")],
  ],
};
const PADTEX: Record<string, string> = {
  "√()": "\\sqrt{x}",
  "^()": "x^{2}",
  "/": "\\tfrac{a}{b}",
  "∠": "\\angle",
  "∥": "\\parallel",
  "⊥": "\\perp",
  "≅": "\\cong",
  "∈": "\\in",
  "≤": "\\le",
  "≥": "\\ge",
  "×": "\\times",
  "÷": "\\div",
  "−": "-",
  "°": "^{\\circ}",
  cm: "\\mathrm{cm}",
};
const padTex = (v: string) => PADTEX[v] ?? (/^[A-Za-z]$/.test(v) ? v : v);

export function MathFields({
  labels,
  values,
  onChange,
  pad,
  open,
  setOpen,
  ariaLabel,
}: {
  labels: string[] | null;
  values: string[];
  onChange: (v: string[]) => void;
  pad: "alg" | "geo";
  open: boolean;
  setOpen: (o: boolean) => void;
  ariaLabel: string;
}) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLTextAreaElement | null)[]>([]);
  const hist = useRef<string[][]>(values.map(() => []));

  function update(j: number, v: string, record = true) {
    if (record) {
      hist.current[j] = [...(hist.current[j] ?? []), values[j]].slice(-60);
    }
    onChange(values.map((s, l) => (l === j ? v : s)));
  }
  function insert(tok: string) {
    const el = refs.current[active];
    if (!el) return;
    el.focus();
    if (tok === "↶") {
      const h = hist.current[active] ?? [];
      const prev = h.pop();
      if (prev !== undefined) {
        onChange(values.map((s, l) => (l === active ? prev : s)));
        requestAnimationFrame(() => el.setSelectionRange(prev.length, prev.length));
      }
      return;
    }
    let start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? start;
    let v = tok;
    if (tok === "⌫") {
      if (start === end) start = Math.max(0, start - 1);
      v = "";
    }
    const pos = start + v.length - Number(v.endsWith("()"));
    update(active, (el.value.slice(0, start) + v + el.value.slice(end)).slice(0, 800));
    requestAnimationFrame(() => el.setSelectionRange(pos, pos));
  }
  const rows = PROFILES[pad];
  return (
    <div className={"edit " + (open ? "withpad" : "single")}>
      <div>
        <div className="fields">
          {values.map((val, j) => (
            <label key={j} className={(active === j && open ? "active " : "") + (labels ? "" : "one")}>
              {labels && <strong>{labels[j]}</strong>}
              <div>
                <textarea
                  dir="auto"
                  aria-label={labels ? `${ariaLabel} — ${labels[j]}` : ariaLabel}
                  ref={(el) => {
                    refs.current[j] = el;
                  }}
                  onFocus={() => {
                    setActive(j);
                    if (!open) setOpen(true);
                  }}
                  placeholder="اكتب هنا…"
                  maxLength={800}
                  value={val}
                  onChange={(e) => update(j, e.target.value.replace(/[\\$]/g, ""))}
                />
                <Preview s={val} />
              </div>
            </label>
          ))}
        </div>
        <button type="button" className="padtoggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Sigma />
          {open ? "إخفاء لوحة الكتابة" : "لوحة الكتابة الرياضية"}
        </button>
      </div>
      {open && (
        <div className="pad compact">
          <div>
            <Sigma /> لوحة الكتابة الرياضية
            <button type="button" className="close" aria-label="إغلاق اللوحة" onClick={() => setOpen(false)}>
              <X size={15} />
            </button>
          </div>
          {rows.map(([label, row]) => (
            <section key={label}>
              <small>{label}</small>
              <div dir="ltr">
                {row.map((v) => (
                  <button type="button" key={v} aria-label={v} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(v)}>
                    {v === "⌫" ? <Delete size={19} /> : v === "↶" ? <Undo2 size={18} /> : <MathText tex={padTex(v)} />}
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────── قائمة منسدلة تعرض الرياضيات ───────── */
function Dropdown({ options, value, onChange, label }: { options: string[]; value: string; onChange: (v: string) => void; label: string }) {
  const [open, setOpen] = useState(false);
  const sel = value !== "" ? Number(value) : -1;
  return (
    <div className="dd">
      <button type="button" className="ddbtn" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => setOpen(!open)}>
        <span>{sel >= 0 ? <Text s={options[sel]} /> : <span className="ph">اختر الإجابة</span>}</span>
        <ChevronDown size={20} />
      </button>
      {open && (
        <div className="ddlist" role="listbox">
          {options.map((o, j) => (
            <button
              type="button"
              role="option"
              aria-selected={sel === j}
              key={j}
              onClick={() => {
                onChange(String(j));
                setOpen(false);
              }}
            >
              <Text s={o} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────── حقل الإجابة بحسب نوع الفرع ───────── */
export function PartInput({
  part,
  value,
  onChange,
  openPad,
  setOpenPad,
}: {
  part: Part;
  value: string;
  onChange: (v: string) => void;
  openPad: string | null;
  setOpenPad: (id: string | null) => void;
}) {
  if (part.kind === "choice" || part.kind === "tf") {
    const opts = part.options ?? TF;
    return (
      <div className={"choices " + (opts.length === 2 ? "row2" : "")}>
        {opts.map((s, j) => (
          <button type="button" key={j} aria-pressed={value === String(j)} onClick={() => onChange(String(j))}>
            <b>{"أبجد"[j]}</b>
            <Text s={s} />
          </button>
        ))}
      </div>
    );
  }
  if (part.kind === "select") return <Dropdown options={part.options ?? []} value={value} onChange={onChange} label="اختر الإجابة" />;
  const isProof = part.kind === "proof";
  const vals = isProof ? PROOF_FIELDS.map((_, i) => value.split(SEP)[i] ?? "") : [value];
  return (
    <MathFields
      labels={isProof ? PROOF_FIELDS : null}
      values={vals}
      pad={part.pad ?? "alg"}
      open={openPad === part.id}
      setOpen={(o) => setOpenPad(o ? part.id : null)}
      ariaLabel={`حقل الإجابة`}
      onChange={(v) => onChange(isProof ? (v.every((x) => !x) ? "" : v.join(SEP)) : v[0])}
    />
  );
}

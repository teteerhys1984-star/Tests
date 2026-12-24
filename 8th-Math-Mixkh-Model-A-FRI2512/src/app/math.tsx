"use client";
import katex from "katex";
import { useRef, useState } from "react";
import { ChevronDown, Delete, Eraser, Sigma, Undo2 } from "lucide-react";
import { SEP, type PubField, type PubQ } from "@/lib/types";

/* ---------- تحويل ما يكتبه الطالب إلى صيغة KaTeX ---------- */
function tex(s: string) {
  return s
    .replace(/[\\${}&#%_~]/g, "")
    .replace(/[−–—]/g, "-")
    .replace(
      /√\(([^()]+)\)|√([\d.]+|[a-z])/gi,
      (_, a, b) => `\\sqrt{${a || b}}`,
    )
    .replace(/\^\(([^()]+)\)|\^(-?[0-9]+)/g, (_, a, b) => `^{${a || b}}`)
    .replace(
      /(\([^()]+\)(?:\^\{[^}]+\})?|[\d.A-Za-z]+(?:\^\{[^}]+\})?)\/(\([^()]+\)|[\d.A-Za-z]+(?:\^\{[^}]+\})?)/g,
      "\\dfrac{$1}{$2}",
    )
    .replace(/×/g, "\\times ")
    .replace(/÷/g, "\\div ")
    .replace(/≤/g, "\\le ")
    .replace(/≥/g, "\\ge ")
    .replace(/≠/g, "\\ne ")
    .replace(/≈/g, "\\approx ")
    .replace(/π/g, "\\pi ")
    .replace(/°/g, "^{\\circ}")
    .replace(/cm/g, "\\,\\mathrm{cm}")
    .replace(/∥/g, "\\parallel ")
    .replace(/⊥/g, "\\perp ")
    .replace(/≅/g, "\\cong ")
    .replace(/△/g, "\\triangle ")
    .replace(/∈/g, "\\in ")
    .replace(/∠/g, "\\angle ");
}

function render(src: string) {
  return katex.renderToString(src, {
    strict: "ignore",
    maxSize: 8,
    throwOnError: false,
  });
}

/** صيغة موثوقة (LaTeX من بنك الأسئلة) معزولة LTR */
export function M({ s }: { s: string }) {
  return (
    <bdi
      dir="ltr"
      className="math"
      dangerouslySetInnerHTML={{ __html: render(s) }}
    />
  );
}

/** ما يكتبه الطالب (صيغة مبسطة) */
export function MathText({ s }: { s: string }) {
  return (
    <bdi
      dir="ltr"
      className="math"
      dangerouslySetInnerHTML={{ __html: render(tex(s)) }}
    />
  );
}

/** نص عربي يتخلله LaTeX موثوق بين علامتي @ */
export function Text({ s }: { s: string }) {
  return (
    <>{s.split("@").map((v, j) => (j % 2 ? <M key={j} s={v} /> : v))}</>
  );
}

export function Lines({ s }: { s: string }) {
  return (
    <>
      {s.split("\n").map((l, i) => (
        <div key={i}>
          <Text s={l} />
        </div>
      ))}
    </>
  );
}

export function Preview({ s }: { s: string }) {
  return (
    <div className="preview" dir={/[ء-ي]/.test(s) ? "rtl" : "ltr"}>
      {s.split("\n").map((line, k) => (
        <div key={k}>
          {line
            .split(/([ء-يً-ْ،؛؟]+(?: [ء-يً-ْ،؛؟]+)*)/)
            .map((v, i) => (i % 2 ? v : v ? <MathText key={i} s={v} /> : null))}
        </div>
      ))}
    </div>
  );
}

/* ---------- لوحة الكتابة الرياضية ---------- */
const NUM = "0 1 2 3 4 5 6 7 8 9 . , ( ) + − × ÷ =";
const SYM_NUM = "a/b √() ^() π ≈ ≤ ≥ < >";
const SYM_GEO = "a/b √() ^() ≈ ≠ °";
const VARS = "x y a b h";
const GEO_TOOLS = "∠ ∥ ⊥ ≅ △ ∈ [ ] cm";
const label = (v: string) =>
  v === "^()" ? "x^2" : v === "√()" ? "√x" : v === "a/b" ? "a/b" : v;

type Target = { j: number; k: number };
const key = (t: Target) => `${t.j}:${t.k}`;
const parts = (v: string, n: number) => {
  const p = v.split(SEP);
  while (p.length < n) p.push("");
  return p.slice(0, n);
};

function PadRow({
  name,
  row,
  insert,
}: {
  name: string;
  row: string;
  insert: (v: string) => void;
}) {
  return (
    <section>
      <small>{name}</small>
      <div dir="ltr">
        {row.split(" ").map((v) => (
          <button
            type="button"
            key={v}
            aria-label={v}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insert(v === "a/b" ? "/" : v)}
          >
            <MathText s={label(v)} />
          </button>
        ))}
      </div>
    </section>
  );
}

function Pad({
  f,
  letters,
  insert,
  close,
}: {
  f: PubField;
  letters: string;
  insert: (v: string) => void;
  close: () => void;
}) {
  const geo = f.pad === "geo";
  return (
    <div className="pad" role="group" aria-label="لوحة الكتابة الرياضية">
      <div>
        <Sigma /> لوحة الكتابة الرياضية
        <button
          type="button"
          className="padclose"
          aria-label="إخفاء لوحة الكتابة"
          onClick={close}
        >
          <ChevronDown size={17} />
        </button>
      </div>
      <PadRow name="عمليات" row={NUM} insert={insert} />
      <PadRow name="رموز" row={geo ? SYM_GEO : SYM_NUM} insert={insert} />
      {f.k === "expr" && <PadRow name="متغيرات" row={VARS} insert={insert} />}
      {geo && (
        <PadRow
          name="هندسة"
          row={[letters, GEO_TOOLS].filter(Boolean).join(" ")}
          insert={insert}
        />
      )}
      <section>
        <small>تحرير</small>
        <div dir="ltr" className="ctl">
          <button
            type="button"
            aria-label="حذف"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insert("⌫")}
          >
            <Delete size={19} />
          </button>
          <button
            type="button"
            aria-label="تراجع"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insert("↶")}
          >
            <Undo2 size={18} />
          </button>
          <button
            type="button"
            aria-label="مسح الحقل"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insert("✕")}
          >
            <Eraser size={18} />
          </button>
        </div>
      </section>
    </div>
  );
}

const DEFAULT_P = ["خطوات الإثبات", "التعليل", "الاستنتاج"];

export function Editor({
  q,
  a,
  change,
}: {
  q: PubQ;
  a: string[];
  change: (v: string[]) => void;
}) {
  const [act, setAct] = useState<Target>({ j: 0, k: 0 });
  const [open, setOpen] = useState(false);
  const refs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const hist = useRef<Record<string, string[]>>({});

  const setPart = (t: Target, v: string) => {
    const f = q.fields[t.j];
    const n = f.p?.length ?? (f.k === "proof" ? 3 : 1);
    const p = parts(a[t.j] ?? "", n);
    p[t.k] = v;
    const out = f.k === "proof" ? p.join(SEP) : p[0];
    change(a.map((s, l) => (l === t.j ? out : s)));
  };
  const getPart = (t: Target) => {
    const f = q.fields[t.j];
    const n = f.p?.length ?? (f.k === "proof" ? 3 : 1);
    return parts(a[t.j] ?? "", n)[t.k];
  };
  const push = (t: Target, v: string) => {
    const h = (hist.current[key(t)] ||= []);
    if (h[h.length - 1] !== v) h.push(v);
    if (h.length > 60) h.shift();
  };
  function insert(v: string) {
    const el = refs.current[key(act)];
    if (!el) return;
    el.focus();
    const cur = el.value;
    if (v === "↶") {
      const h = hist.current[key(act)] || [];
      const prev = h.pop();
      if (prev !== undefined) setPart(act, prev);
      return;
    }
    push(act, cur);
    if (v === "✕") {
      setPart(act, "");
      return;
    }
    let start = el.selectionStart,
      end = el.selectionEnd;
    if (v === "⌫") {
      if (start === end) start = Math.max(0, start - 1);
      v = "";
    }
    const pos = start + v.length - Number(v.endsWith("()"));
    setPart(act, (cur.slice(0, start) + v + cur.slice(end)).slice(0, 700));
    requestAnimationFrame(() => el.setSelectionRange(pos, pos));
  }

  return (
    <div className="fields">
      {q.fields.map((f, j) => {
        const text = f.k === "num" || f.k === "expr" || f.k === "pt" || f.k === "sci" || f.k === "rad" || f.k === "proof";
        const showPad = text && open && act.j === j;
        const n = f.p?.length ?? (f.k === "proof" ? 3 : 1);
        const labels = f.p ?? (f.k === "proof" ? DEFAULT_P : [""]);
        return (
          <div
            key={j}
            className={`fld${act.j === j ? " active" : ""}${showPad ? " withpad" : ""}`}
          >
            <div className="fmain">
              <div className="flabel">
                <strong>
                  <Text s={f.l} />
                </strong>
                {text && (
                  <button
                    type="button"
                    className="padtoggle"
                    aria-pressed={showPad}
                    onClick={() => {
                      setAct({ j, k: act.j === j ? act.k : 0 });
                      setOpen(!(open && act.j === j));
                    }}
                  >
                    <Sigma size={16} /> لوحة الكتابة
                  </button>
                )}
              </div>
              {f.k === "choice" && (
                <div className="choices">
                  {f.o!.map((s, o) => (
                    <button
                      type="button"
                      key={o}
                      aria-pressed={a[j] === String(o)}
                      onClick={() =>
                        change(a.map((x, l) => (l === j ? String(o) : x)))
                      }
                    >
                      <b>{"أبجد"[o]}</b>
                      <Text s={s} />
                    </button>
                  ))}
                </div>
              )}
              {f.k === "select" && (
                <select
                  className="drop"
                  value={a[j]}
                  aria-label="اختر الإجابة"
                  onChange={(e) =>
                    change(a.map((x, l) => (l === j ? e.target.value : x)))
                  }
                >
                  <option value="">اختر الإجابة…</option>
                  {f.o!.map((s, o) => (
                    <option key={o} value={String(o)}>
                      {s}
                    </option>
                  ))}
                </select>
              )}
              {text &&
                Array.from({ length: n }, (_, k) => {
                  const t = { j, k };
                  const v = parts(a[j] ?? "", n)[k];
                  return (
                    <div className="area" key={k}>
                      {labels[k] && <small>{labels[k]}</small>}
                      <textarea
                        dir="auto"
                        ref={(el) => {
                          refs.current[key(t)] = el;
                        }}
                        onFocus={() => {
                          setAct(t);
                          setOpen(true);
                        }}
                        rows={f.k === "proof" ? 3 : 2}
                        placeholder="اكتب هنا…"
                        maxLength={700}
                        value={v}
                        onChange={(e) => {
                          push(t, getPart(t));
                          setPart(t, e.target.value.replace(/[\\$]/g, ""));
                        }}
                      />
                      <Preview s={v} />
                    </div>
                  );
                })}
            </div>
            {showPad && (
              <Pad
                f={f}
                letters={q.L ?? ""}
                insert={insert}
                close={() => setOpen(false)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export const answered = (f: PubField, v: string) =>
  f.k === "proof" ? v.split(SEP).some((s) => s.trim()) : !!v.trim();

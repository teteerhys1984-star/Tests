import katex from "katex";
import { useRef, useState } from "react";
import { Delete, Sigma } from "lucide-react";
import { toTex } from "./calc";
import { letters, type Item } from "./exam";

/** Render raw LaTeX (authored content) — always LTR isolated. */
export function MathTex({ s }: { s: string }) {
  let html = "";
  try {
    html = katex.renderToString(s, { strict: "ignore", maxSize: 8, throwOnError: true });
  } catch {
    return <bdi dir="ltr">{s.replace(/[\\${}]/g, "")}</bdi>;
  }
  return <bdi dir="ltr" className="math" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Render typed student input (simple syntax) as math. */
export function MathTyped({ s }: { s: string }) {
  try {
    return (
      <bdi
        dir="ltr"
        className="math"
        dangerouslySetInnerHTML={{
          __html: katex.renderToString(toTex(s), { strict: "ignore", maxSize: 8, throwOnError: true }),
        }}
      />
    );
  } catch {
    return <bdi dir="ltr">{s.replace(/[\\$]/g, "")}</bdi>;
  }
}

/** Arabic text with @latex@ segments. */
export function Text({ s }: { s: string }) {
  return <>{s.split("@").map((v, j) => (j % 2 ? <MathTex key={j} s={v} /> : v))}</>;
}
export function Lines({ s }: { s: string }) {
  return (
    <>
      {s.split("\n").map((l, i) => (
        <div key={i} className="ln">
          <Text s={l} />
        </div>
      ))}
    </>
  );
}

export function Sec({ s }: { s: string }) {
  return (
    <>
      {s.split(/(\d+\))/).map((v, i) => (i % 2 ? <bdi key={i} dir="ltr">{v}</bdi> : v))}
    </>
  );
}

const AR = /([ء-يً-ْ،؛؟]+(?: [ء-يً-ْ،؛؟]+)*)/;
export function Preview({ s }: { s: string }) {
  return (
    <div className="preview">
      {s.split("\n").map((line, k) => (
        <div key={k} dir={/[ء-ي]/.test(line) ? "rtl" : "ltr"}>
          {line.split(AR).map((v, i) =>
            i % 2 ? v : v.trim() ? <MathTyped key={i} s={v} /> : v ? " " : null,
          )}
        </div>
      ))}
    </div>
  );
}

/* ───────────── Diagrams ───────────── */
function Lbl({ x, y, t, num }: { x: number; y: number; t: string; num?: boolean }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      dominantBaseline="middle"
      fontSize="19"
      fontStyle={num ? "normal" : "italic"}
      fontFamily={num ? "KaTeX_Main, serif" : "KaTeX_Math, KaTeX_Main, serif"}
      fill="#2f2b3f"
    >
      {t}
    </text>
  );
}
function Chev({ cx, y }: { cx: number; y: number }) {
  return (
    <path
      d={`M${cx - 8} ${y - 5}L${cx - 2} ${y}L${cx - 8} ${y + 5}M${cx} ${y - 5}L${cx + 6} ${y}L${cx} ${y + 5}`}
      strokeWidth="1.8"
    />
  );
}

export function Diagram({ fig }: { fig: "ex2" | "p2" }) {
  if (fig === "ex2") {
    const O = [150, 22], M = [28, 160], N = [284, 160];
    const P = [O[0] + (M[0] - O[0]) / 3, O[1] + (M[1] - O[1]) / 3];
    const Q = [O[0] + (N[0] - O[0]) / 3, O[1] + (N[1] - O[1]) / 3];
    return (
      <svg className="figure" viewBox="0 0 320 200" role="img" aria-label="الشكل المجاور: المثلث OMN">
        <g stroke="#3d3a4e" strokeWidth="2.2" fill="none" strokeLinejoin="round" strokeLinecap="round">
          <path d={`M${O} L${M} L${N} Z`} />
          <path d={`M${P} L${Q}`} />
          <Chev cx={(P[0] + Q[0]) / 2} y={P[1]} />
          <Chev cx={(M[0] + N[0]) / 2} y={M[1]} />
        </g>
        <Lbl x={O[0]} y={9} t="O" />
        <Lbl x={P[0] - 16} y={P[1] - 4} t="P" />
        <Lbl x={Q[0] + 16} y={Q[1] - 4} t="Q" />
        <Lbl x={M[0] - 14} y={M[1] + 10} t="M" />
        <Lbl x={N[0] + 14} y={N[1] + 10} t="N" />
        <Lbl x={(O[0] + P[0]) / 2 - 16} y={(O[1] + P[1]) / 2 - 4} t="6" num />
        <Lbl x={(Q[0] + N[0]) / 2 + 18} y={(Q[1] + N[1]) / 2} t="10" num />
        <Lbl x={(M[0] + N[0]) / 2} y={M[1] + 24} t="24" num />
      </svg>
    );
  }
  // Problem 2: coordinates derived from AB = 10, BC = 12 (midpoints exact)
  const X = (v: number) => 20 + 20 * v;
  const Y = (v: number) => 215 - 20 * v;
  const B = [0, 0], C = [12, 0], A = [4.5, Math.sqrt(100 - 4.5 * 4.5)];
  const mid = (u: number[], v: number[]) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
  const M = mid(A, B), Nn = mid(A, C), E = mid(B, C);
  const D = [2 * Nn[0] - M[0], 2 * Nn[1] - M[1]];
  const I = mid(M, Nn), Oo = mid(M, C);
  const pt = (p: number[]) => `${X(p[0])} ${Y(p[1])}`;
  return (
    <svg className="figure" viewBox="0 0 340 245" role="img" aria-label="الشكل المجاور: المثلث ABC">
      <g stroke="#3d3a4e" strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={`M${pt(A)} L${pt(B)} L${pt(C)} Z`} />
        <path d={`M${pt(M)} L${pt(D)}`} />
        <path d={`M${pt(A)} L${pt(E)}`} />
        <path d={`M${pt(M)} L${pt(C)}`} />
        <path d={`M${pt(B)} L${pt(D)}`} />
        <path d={`M${pt(C)} L${pt(D)}`} />
      </g>
      <g fill="#3d3a4e">
        {[I, Nn, Oo].map((p, i) => (
          <circle key={i} cx={X(p[0])} cy={Y(p[1])} r="3.4" />
        ))}
      </g>
      <Lbl x={X(A[0])} y={Y(A[1]) - 13} t="A" />
      <Lbl x={X(M[0]) - 15} y={Y(M[1]) - 2} t="M" />
      <Lbl x={X(I[0]) - 4} y={Y(I[1]) - 13} t="I" />
      <Lbl x={X(Nn[0]) + 10} y={Y(Nn[1]) - 13} t="N" />
      <Lbl x={X(D[0]) + 15} y={Y(D[1]) - 2} t="D" />
      <Lbl x={X(Oo[0]) + 5} y={Y(Oo[1]) + 16} t="O" />
      <Lbl x={X(B[0]) - 10} y={Y(B[1]) + 6} t="B" />
      <Lbl x={X(E[0])} y={Y(E[1]) + 17} t="E" />
      <Lbl x={X(C[0]) + 12} y={Y(C[1]) + 6} t="C" />
    </svg>
  );
}

/* ───────────── Editor ───────────── */
const ROW = {
  alg: "x ^() √() /",
  sci: "×10^() ^() √() /",
  cmp: "< > ≤ ≥",
  ops: "= + − × ÷ ( ) . % 0 1 2 3 4 5 6 7 8 9 ⌫",
};
const SHOW: Record<string, string> = {
  "^()": "x^{2}",
  "√()": "\\sqrt{x}",
  "/": "\\frac{a}{b}",
  "×10^()": "\\times10^{n}",
  "∥": "\\parallel",
  "≅": "\\cong",
  "∠": "\\angle",
  "△": "\\triangle",
  "⊥": "\\perp",
  "×": "\\times",
  "÷": "\\div",
  "≤": "\\le",
  "≥": "\\ge",
  "−": "-",
  "%": "\\%",
};

function rowsFor(q: Item): [string, string][] {
  const sym = Array.from(
    new Set(
      q.tools
        .filter((t) => t === "alg" || t === "sci" || t === "cmp")
        .flatMap((t) => ROW[t as "alg"].split(" ")),
    ),
  ).join(" ");
  const out: [string, string][] = [];
  if (sym) out.push(["رموز", sym]);
  if (q.tools.includes("ops")) out.push(["عمليات", ROW.ops]);
  if (q.tools.includes("geo")) out.push(["هندسة", `${q.letters} ∠ ∥ ⊥ ≅ △ [ ] ( )`]);
  return out;
}

export function Editor({
  q,
  a,
  change,
}: {
  q: Item;
  a: string[];
  change: (v: string[]) => void;
}) {
  const [active, set] = useState(0);
  const refs = useRef<(HTMLTextAreaElement | null)[]>([]);
  const update = (j: number, v: string) => change(a.map((s, l) => (l === j ? v : s)));
  function insert(v: string) {
    const el = refs.current[active];
    if (!el) return;
    el.focus();
    let start = el.selectionStart,
      end = el.selectionEnd;
    if (v === "⌫") {
      if (start === end) start = Math.max(0, start - 1);
      v = "";
    }
    const pos = start + v.length - Number(v.endsWith("()"));
    update(active, (el.value.slice(0, start) + v + el.value.slice(end)).slice(0, 500));
    requestAnimationFrame(() => el.setSelectionRange(pos, pos));
  }
  if (q.kind === "mcq")
    return (
      <div className="choices">
        {q.choices!.map((s, j) => (
          <button key={j} aria-pressed={a[0] === String(j)} onClick={() => change([String(j)])}>
            <b dir="ltr">{letters[j]}</b>
            <Text s={s} />
          </button>
        ))}
      </div>
    );
  if (q.kind === "tf")
    return (
      <div className="choices tf">
        {[
          ["T", "صح"],
          ["F", "غلط"],
        ].map(([v, l]) => (
          <button key={v} aria-pressed={a[0] === v} onClick={() => change([v])}>
            {l}
          </button>
        ))}
      </div>
    );
  const pad = q.kind === "calc";
  return (
    <div className={pad ? "edit" : "edit single"}>
      <div className="fields">
        {q.fields.map((s, j) => (
          <label key={j} className={active === j ? "active" : ""}>
            <strong>{q.kind === "fill" ? "الإجابة" : <Text s={s} />}</strong>
            <div>
              <textarea
                dir="auto"
                ref={(el) => {
                  refs.current[j] = el;
                }}
                onFocus={() => set(j)}
                placeholder="اكتب هنا…"
                maxLength={500}
                value={a[j]}
                onChange={(e) => update(j, e.target.value.replace(/[\\$]/g, ""))}
              />
              {pad && <Preview s={a[j]} />}
            </div>
          </label>
        ))}
      </div>
      {pad && (
        <div className="pad">
          <div>
            <Sigma /> لوحة الكتابة الرياضية
          </div>
          {rowsFor(q).map(([label, row]) => (
            <section key={label}>
              <small>{label}</small>
              <div dir="ltr">
                {row.split(" ").map((v) => (
                  <button key={v} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => insert(v)}>
                    {v === "⌫" ? (
                      <Delete size={19} />
                    ) : /^[A-Z]$/.test(v) ? (
                      <span className="let">{v}</span>
                    ) : (
                      <MathTex s={SHOW[v] ?? v} />
                    )}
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
